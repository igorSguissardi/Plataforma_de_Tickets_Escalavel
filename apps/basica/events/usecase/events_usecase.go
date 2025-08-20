package usecase

import (
	"events/dto"
	"events/model"
	"events/repository"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// EventUsecase encapsula a lógica de negócios para eventos.
// Ele coordena as interações entre os repositórios de eventos, localizações e organizadores.
type EventUsecase struct {
	EventRepository  repository.EventRepository
	LocationUsecase  LocationUsecase
	OrganizerUsecase OrganizerUsecase
}

// NewEventUsecase cria uma nova instância de EventUsecase.
func NewEventUsecase(EventRepository repository.EventRepository, LocationUsecase LocationUsecase, OrganizerUsecase OrganizerUsecase) EventUsecase {
	return EventUsecase{
		EventRepository:  EventRepository,
		LocationUsecase:  LocationUsecase,
		OrganizerUsecase: OrganizerUsecase,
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
	new_event := model.Event{
		Id:          uuid.New().String(),
		Name:        event.Name,
		Description: event.Description,
		Event_Date:  event.Event_Date,
		Image_URL:   event.Image_URL,
		Genre:       event.Genre,
		Location:    event.Location,
		Organizer:   event.Organizer,
		Created_at:  time.Now(),
		Updated_at:  time.Now(),
	}

	created_event, id, err := eu.EventRepository.CreateEvent(new_event)

	if err != nil {
		fmt.Println(err)
		return dto.EventResponseDTO{}, err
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
	}
	return event_response, nil
}

// GetAllEvent retorna uma lista de todos os eventos.
// Para cada evento, ele busca os detalhes da localização e do organizador associados
// e monta uma lista de DTOs de resposta.
func (eu *EventUsecase) GetAllEvent() ([]dto.EventResponseDTO, error) {
	events, _ := eu.EventRepository.FindAllEvents()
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
		}
		eventResponses = append(eventResponses, eventResponse)
	}
	return eventResponses, nil
}
