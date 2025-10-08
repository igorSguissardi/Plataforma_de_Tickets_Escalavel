package usecase
/*
Package usecase contém a lógica de negócios da aplicação Eventos.

Este arquivo, events_usecase.go, implementa a interface IEventUsecase,
orquestrando operações de eventos, como validação, persistência e comunicação
com outros microsserviços (e.g., serviço de Tickets) e serviços externos (e.g., S3).
*/

import (
	"bytes"
	"context"
	"encoding/json"
	"events/dto"
	"events/model"
	"events/repository"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/google/uuid"
)

// EventUsecase encapsula a lógica de negócios para eventos.
// Ele coordena as interações entre os repositórios de eventos, localizações e organizadores.
type EventUsecase struct {
	EventRepository repository.EventRepository
}

type IEventUsecase interface {
	CreateEvent(event dto.EventCreationDTO) (dto.EventResponseDTO, error)
	GetEventById(id string) (dto.EventResponseDTO, error)
	GetAllEvent() ([]dto.EventResponseDTO, error)
	DeleteEvent(id string) error
	UploadUsecase(filename string, file io.Reader) (string, error)
}

// CreateEvent orquestra a criação de um novo evento.
// 1. Verifica a existência de um evento com o mesmo nome e data.
// 2. Gera um novo ID para o evento e anexa este ID aos tickets.
// 3. Persiste o evento no repositório.
// 4. Faz uma chamada HTTP para o serviço de Tickets para criar os ingressos associados.
//
// Parâmetros:
//   event (dto.EventCreationDTO): O DTO contendo os dados do novo evento.
//
// Retorna:
//   (dto.EventResponseDTO): O DTO de resposta do evento criado.
//   (error): Retorna um erro se o evento já existir, falhar na persistência ou na comunicação com o serviço de Tickets.

func NewEventUsecase(EventRepository repository.EventRepository) IEventUsecase {
	return &EventUsecase{
		EventRepository: EventRepository,
	}
}

// CreateEvent orquestra a criação de um novo evento.
// Ele verifica se o evento já existe, cria a localização e o organizador associados,
// salva o evento e retorna um DTO de resposta.
func (eu *EventUsecase) CreateEvent(event dto.EventCreationDTO) (dto.EventResponseDTO, error) {
	events, _ := eu.EventRepository.FindEventByNameAndDate(event.Name, event.Event_Date)
	if len(events) > 0 {
		return dto.EventResponseDTO{}, fmt.Errorf("evento já existe")
	}
	event_id := uuid.New().String()
	for i := range event.Tickets {
		event.Tickets[i].EventID = event_id
	}
	new_event := model.Event{
		Id:          event_id,
		Name:        event.Name,
		Description: event.Description,
		Event_Date:  event.Event_Date,
		Image_URL:   event.Image_URL,
		Genre:       event.Genre,
		Location:    event.Location,
		Organizer:   event.Organizer,
		Tickets:     event.Tickets,
		Created_at:  time.Now(),
		Updated_at:  time.Now(),
	}

	created_event, id, err := eu.EventRepository.CreateEvent(new_event)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}

	type ticketPayload struct {
		Sector   string  `json:"sector"`
		Type     string  `json:"type"`
		Price    float64 `json:"price"`
		EventID  string  `json:"event_id"`
		Quantity int     `json:"quantity"`
	}

	ticketsPayload := make([]ticketPayload, 0, len(new_event.Tickets))
	for _, t := range new_event.Tickets {
		ticketsPayload = append(ticketsPayload, ticketPayload{
			Sector:   t.Sector,
			Type:     t.Type,
			Price:    t.Price,
			EventID:  t.EventID,
			Quantity: t.Quantity,
		})
	}

	jsonData, err := json.Marshal(ticketsPayload)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}

	envURL := os.Getenv("TICKETS_SERVICE_URL")
	if envURL == "" {
		envURL = "http://localhost:8001/createTickets"
	}
	fmt.Println(ticketsPayload)
	req, err := http.NewRequest("POST", envURL, bytes.NewBuffer(jsonData))
	if err != nil {
		return dto.EventResponseDTO{}, err
	}
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return dto.EventResponseDTO{}, fmt.Errorf("tickets service error: status %d: %s", resp.StatusCode, string(body))
	}

	eventResponse := dto.EventResponseDTO{
		Id:          id,
		Name:        created_event.Name,
		Description: created_event.Description,
		Event_Date:  created_event.Event_Date,
		Image_URL:   created_event.Image_URL,
		Genre:       created_event.Genre,
		Location:    created_event.Location,
		Organizer:   created_event.Organizer,
		Tickets:     created_event.Tickets,
	}

	return eventResponse, nil
}
// GetEventById busca um evento pelo seu ID.
// Ele recupera o evento e, em seguida, busca os detalhes da localização e do organizador associados
// para montar o DTO de resposta.
func (eu *EventUsecase) GetEventById(id string) (dto.EventResponseDTO, error) {
	event, err := eu.EventRepository.FindEventById(id)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}
	event_response := dto.EventResponseDTO{
		Id:          id,
		Name:        event.Name,
		Description: event.Description,
		Event_Date:  event.Event_Date,
		Image_URL:   event.Image_URL,
		Genre:       event.Genre,
		Location:    event.Location,
		Organizer:   event.Organizer,
		Tickets:     event.Tickets,
	}
	return event_response, nil
}

// GetAllEvent retorna uma lista de todos os eventos.
// Para cada evento, ele busca os detalhes da localização e do organizador associados
// e monta uma lista de DTOs de resposta.
func (eu *EventUsecase) GetAllEvent() ([]dto.EventResponseDTO, error) {
	events, err := eu.EventRepository.FindAllEvents()
	if err != nil {
		return []dto.EventResponseDTO{}, err
	}
	var eventResponses []dto.EventResponseDTO
	for _, event := range events {
		eventResponse := dto.EventResponseDTO{
			Id:          event.Id,
			Name:        event.Name,
			Description: event.Description,
			Event_Date:  event.Event_Date,
			Image_URL:   event.Image_URL,
			Genre:       event.Genre,
			Location:    event.Location,
			Organizer:   event.Organizer,
			Tickets:     event.Tickets,
		}
		eventResponses = append(eventResponses, eventResponse)
	}
	return eventResponses, nil
}

func (eu *EventUsecase) DeleteEvent(id string) error {
	err := eu.EventRepository.DeleteEvent(id)
	if err != nil {
		return err
	}
	return nil
}

func (eu *EventUsecase) UploadUsecase(filename string, file io.Reader) (string, error) {
	ctx := context.Background()
	sdkConfig, _ := config.LoadDefaultConfig(ctx)
	s3Client := s3.NewFromConfig(sdkConfig)

	_, err := s3Client.PutObject(context.TODO(), &s3.PutObjectInput{
		Bucket: aws.String("events-microsservice-bucket"),
		Key:    aws.String(filename),
		Body:   file,
	})
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("https://%s.s3.%s.amazonaws.com/%s", "events-microsservice-bucket", "us-east-1", filename), nil
}
