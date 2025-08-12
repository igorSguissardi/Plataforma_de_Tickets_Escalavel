package dto

import (
	"events/model"
	"time"
)

type EventCreationDTO struct {
	Name        string
	Description string
	Event_Date  time.Time
	Image_URL   string
	Genre       string
	Location    model.Location
	Organizer   model.Organizer
}

type EventRecoveryDTO struct {
	ID          uint
	Name        string
	Description string
	Event_Date  time.Time
	Image_URL   string
	Genre       string
	LocationID  uint
	OrganizerID uint
}

func NewEventRecoveryDTO(event model.Event) EventRecoveryDTO {
	return EventRecoveryDTO{
		ID:          event.ID,
		Name:        event.Name,
		Description: event.Description,
		Event_Date:  event.Event_Date,
		Image_URL:   event.Image_URL,
		Genre:       event.Genre,
		LocationID:  event.LocationID,
		OrganizerID: event.OrganizerID,
	}
}
