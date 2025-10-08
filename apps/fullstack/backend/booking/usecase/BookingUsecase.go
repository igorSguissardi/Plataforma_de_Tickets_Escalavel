package usecase

// BookingUsecase representa o caso de uso principal responsável por coordenar as operações
// de criação de sessões de reserva, adição e remoção de ingressos do carrinho, 
// integração com serviços externos (Tickets, Pagamentos e Fila), e persistência via repositório.
//
// Ela atua como uma camada intermediária entre o domínio e os repositórios, 
// garantindo a orquestração das regras de negócio de reserva de ingressos.


import (
	"booking-microservice/dto"
	"booking-microservice/models"
	"booking-microservice/repository"
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"
)

// NewBookingUsecase cria e retorna uma nova instância de BookingUsecase.
//
// Parâmetros:
//   - br: instância de BookingRepository responsável por persistir os dados da sessão.
//
// Retorno:
//   - Uma nova instância de BookingUsecase pronta para uso.


type BookingUsecase struct {
	BookingRepository repository.BookingRepository
}

func NewBookingUsecase(br repository.BookingRepository) BookingUsecase {
	return BookingUsecase{
		BookingRepository: br,
	}
}

func (bu *BookingUsecase) CreateSession(session models.BookingSession) error {
	return bu.BookingRepository.CreateSession(session)
}

func (bu *BookingUsecase) AddToCart(order dto.Order, session_id string) error {
	id, err := bu.ReserveTicketInTicketsService(order)
	if err != nil {
		return err
	}

	booking_session, err := bu.BookingRepository.GetDataBySessionId(session_id)
	if err != nil {
		return err
	}

	if booking_session == nil {
		return fmt.Errorf("session with id '%s' not found", session_id)
	}

	booking_session.Tickets = append(booking_session.Tickets, models.TicketsInfo{
		Ticket_Type_Id: order.Ticket_Type_Id,
		Ticket_Id:      fmt.Sprintf("%d", id),
	})
	err = bu.BookingRepository.UpdateSession(session_id, *booking_session)
	if err != nil {
		return err
	}
	return nil
}

func (bu *BookingUsecase) RemoveFromCart(ticket_id string, session_id string) error {
	// First, release the ticket via tickets service
	if err := bu.ReleaseTicket(ticket_id); err != nil {
		return err
	}

	booking_session, err := bu.BookingRepository.GetDataBySessionId(session_id)
	if err != nil {
		return err
	}

	for i, ticket := range booking_session.Tickets {
		if ticket.Ticket_Id == ticket_id {
			booking_session.Tickets = append(booking_session.Tickets[:i], booking_session.Tickets[i+1:]...)
			break
		}
	}

	err = bu.BookingRepository.UpdateSession(session_id, *booking_session)
	if err != nil {
		return err
	}
	return nil
}

func (bu *BookingUsecase) ReserveTicketInTicketsService(order dto.Order) (uint, error) {
	jsonData, err := json.Marshal(order)
	if err != nil {
		return 0, err
	}

	envURL := os.Getenv("TICKETS_SERVICE_URL")
	if envURL == "" {
		envURL = "http://tickets_service:8001/reserveTicket"
	}

	req, err := http.NewRequest("POST", envURL, bytes.NewBuffer(jsonData))
	if err != nil {
		return 0, err
	}
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return 0, fmt.Errorf("tickets service error: status %d: %s", resp.StatusCode, string(body))
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return 0, err
	}

	var result struct {
		TicketID uint `json:"ticket_id"`
	}
	if err := json.Unmarshal(body, &result); err != nil {
		return 0, err
	}

	return result.TicketID, nil
}

// ReleaseTicket calls tickets service to return a reserved ticket to available.
func (bu *BookingUsecase) ReleaseTicket(ticketID string) error {
	base := os.Getenv("TICKETS_SERVICE_BASE_URL")
	if base == "" {
		base = "http://tickets_service:8001"
	}
	releaseURL := fmt.Sprintf("%s/tickets/%s/release", base, ticketID)

	req, err := http.NewRequest("POST", releaseURL, nil)
	if err != nil {
		return err
	}
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("tickets service error: status %d: %s", resp.StatusCode, string(body))
	}

	return nil
}

// Checkout envia a sessão para o serviço de pagamentos.
func (bu *BookingUsecase) Checkout(sessionID string) (string, error) {
	session, err := bu.BookingRepository.GetDataBySessionId(sessionID)
	if err != nil {
		return "", err
	}
	if session == nil {
		return "", fmt.Errorf("session not found")
	}

	payload := map[string]interface{}{
		"session_id": session.Id,
		"user_id":    session.User_Id,
		"event_id":   session.Event_Id,
		"tickets":    session.Tickets,
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		return "", err
	}

	paymentURL := os.Getenv("PAYMENT_SERVICE_URL")
	if paymentURL == "" {
		paymentURL = "http://nginx/payment/checkout"
	}

	req, err := http.NewRequest("POST", paymentURL, bytes.NewBuffer(jsonData))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("payment service error: status %d: %s", resp.StatusCode, string(body))
	}

	return string(body), nil
}

func (bu *BookingUsecase) ValidateQueueToken(token string) (bool, error) {
	queueURL := os.Getenv("QUEUE_SERVICE_URL")
	if queueURL == "" {
		queueURL = "http://queue_service:3005/queue/validate-token"
	}

	payload := map[string]string{"token": token}
	jsonData, err := json.Marshal(payload)
	if err != nil {
		return false, err
	}

	req, err := http.NewRequest("POST", queueURL, bytes.NewBuffer(jsonData))
	if err != nil {
		return false, err
	}
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		fmt.Printf("[DEBUG] Erro ao conectar com queue-service: %v\n", err)
		return false, err
	}
	defer resp.Body.Close()

    // LOG ADICIONADO AQUI
    bodyBytes, _ := io.ReadAll(resp.Body)
    fmt.Printf("[DEBUG] Resposta do queue-service: StatusCode=%d, Body=%s\n", resp.StatusCode, string(bodyBytes))

	if resp.StatusCode != http.StatusCreated && resp.StatusCode != http.StatusOK {
		return false, nil 
	}

	var result struct {
		Valid bool `json:"valid"`
	}
    // Precisamos "rebobinar" o corpo da resposta, pois io.ReadAll o consome
	if err := json.Unmarshal(bodyBytes, &result); err != nil {
        fmt.Printf("[DEBUG] Erro ao decodificar JSON do queue-service: %v\n", err)
		return false, err
	}

	return result.Valid, nil
}