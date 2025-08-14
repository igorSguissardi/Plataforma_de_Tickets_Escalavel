package usecase

import (
	"errors"
	"events/dto"
	"events/model"
	"events/repository"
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

	events, err := eu.EventRepository.FindEventByNameAndDate(event.Name, event.Event_Date)
	if err != nil || len(events) > 0 {
		return dto.EventResponseDTO{}, errors.New("esse evento já existe")
	}

	location_id := eu.LocationUsecase.CreateLocation(event.Location)
	organizer_id := eu.OrganizerUsecase.CreateOrganizer(event.Organizer)

	new_event := model.Event{
		Name:        event.Name,
		Description: event.Description,
		Event_Date:  event.Event_Date,
		Image_URL:   event.Image_URL,
		Genre:       event.Genre,
		LocationID:  location_id,
		OrganizerID: organizer_id,
	}
	created_event := eu.EventRepository.CreateEvent(new_event)

	location, err := eu.LocationUsecase.GetLocationById(created_event.LocationID)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}

	organizer, err := eu.OrganizerUsecase.GetOrganizerById(created_event.OrganizerID)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}

	eventResponse := dto.EventResponseDTO{
		ID:          created_event.ID,
		Name:        created_event.Name,
		Description: created_event.Description,
		Event_Date:  created_event.Event_Date,
		Image_URL:   created_event.Image_URL,
		Genre:       created_event.Genre,
		Location:    location,
		Organizer:   organizer,
	}

	return eventResponse, nil
}

// GetEventById busca um evento pelo seu ID.
// Ele recupera o evento e, em seguida, busca os detalhes da localização e do organizador associados
// para montar o DTO de resposta.
func (eu *EventUsecase) GetEventById(id uint) (dto.EventResponseDTO, error) {
	event, err := eu.EventRepository.FindEventById(id)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}
	location, err := eu.LocationUsecase.GetLocationById(event.LocationID)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}
	event.Location = location

	organizer, err := eu.OrganizerUsecase.GetOrganizerById(event.OrganizerID)
	if err != nil {
		return dto.EventResponseDTO{}, err
	}
	event.Organizer = organizer

	eventResponse := dto.EventResponseDTO{
		ID:          event.ID,
		Name:        event.Name,
		Description: event.Description,
		Event_Date:  event.Event_Date,
		Image_URL:   event.Image_URL,
		Genre:       event.Genre,
		Location:    event.Location,
		Organizer:   event.Organizer,
	}
	return eventResponse, nil
}

// GetAllEvent retorna uma lista de todos os eventos.
// Para cada evento, ele busca os detalhes da localização e do organizador associados
// e monta uma lista de DTOs de resposta.
func (eu *EventUsecase) GetAllEvent() ([]dto.EventResponseDTO, error) {
	events, err := eu.EventRepository.FindAllEvents()
	if err != nil {
		return nil, errors.New("erro ao buscar eventos no repositório")
	}

	var eventResponses []dto.EventResponseDTO
	for _, event := range events {
		location, err := eu.LocationUsecase.GetLocationById(event.LocationID)
		if err != nil {
			continue
		}
		organizer, err := eu.OrganizerUsecase.GetOrganizerById(event.OrganizerID)
		if err != nil {
			continue
		}
		eventResponse := dto.EventResponseDTO{
			ID:          event.ID,
			Name:        event.Name,
			Description: event.Description,
			Event_Date:  event.Event_Date,
			Image_URL:   event.Image_URL,
			Genre:       event.Genre,
			Location:    location,
			Organizer:   organizer,
		}
		eventResponses = append(eventResponses, eventResponse)
	}

	return eventResponses, nil
}
