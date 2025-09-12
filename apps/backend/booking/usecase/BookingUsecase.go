package usecase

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
	id, err := bu.FindTicket(order)
	if err != nil {
		return err
	}

	booking_session, err := bu.BookingRepository.GetDataBySessionId(session_id)
	if err != nil {
		return err
	}

	booking_session.Tickets = append(booking_session.Tickets, models.TicketsInfo{
		Ticket_Type_Id: order.Ticket_Type_Id,
		Ticket_Id:      id,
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

func (bu *BookingUsecase) FindTicket(order dto.Order) (string, error) {
	jsonData, err := json.Marshal(order)
	if err != nil {
		return "", err
	}

	envURL := os.Getenv("TICKETS_SERVICE_URL")
	if envURL == "" {
		envURL = "http://tickets_service:8000/buyTicket"
	}

	req, err := http.NewRequest("POST", envURL, bytes.NewBuffer(jsonData))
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

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("tickets service error: status %d: %s", resp.StatusCode, string(body))
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	var result struct {
		ID string `json:"id"`
	}
	if err := json.Unmarshal(body, &result); err != nil {
		return "", err
	}

	return result.ID, nil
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
		paymentURL = "http://payment_service:9000/checkout"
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
