package usecase

import (
	"errors"
	"events/dto"
	"events/model"
	"events/repository"
)

type EventUsecase struct {
	EventRepository  repository.EventRepository
	LocationUsecase  LocationUsecase
	OrganizerUsecase OrganizerUsecase
}

func NewEventUsecase(EventRepository repository.EventRepository, LocationUsecase LocationUsecase, OrganizerUsecase OrganizerUsecase) EventUsecase {
	return EventUsecase{
		EventRepository:  EventRepository,
		LocationUsecase:  LocationUsecase,
		OrganizerUsecase: OrganizerUsecase,
	}
}

func (eu *EventUsecase) CreateEvent(event dto.EventCreationDTO) (dto.EventRecoveryDTO, error) {

	events, err := eu.EventRepository.FindEventByNameAndDate(event.Name, event.Event_Date)
	if err != nil || len(events) > 0 {
		return dto.EventRecoveryDTO{}, errors.New("esse evento já existe")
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
	event_recovery := dto.NewEventRecoveryDTO(created_event)
	return event_recovery, nil
}

func (eu *EventUsecase) GetEventById(id uint) (model.Event, error) {
	event, err := eu.EventRepository.FindEventById(id)
	if err != nil {
		return model.Event{}, err
	}
	location, err := eu.LocationUsecase.GetLocationById(event.LocationID)
	if err != nil {
		return model.Event{}, err
	}
	event.Location = location

	organizer, err := eu.OrganizerUsecase.GetOrganizerById(event.OrganizerID)
	if err != nil {
		return model.Event{}, err
	}
	event.Organizer = organizer
	return event, nil
}

func (eu *EventUsecase) GetAllEvent() ([]model.Event, error) {
	events,err := eu.EventRepository.FindAllEvents()
	return events,err
}