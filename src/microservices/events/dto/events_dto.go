package dto

import (
	"events/model"
	"time"
)

type EventCreationDTO struct {
	Name        string          `validate:"required"`
	Description string          `validate:"required"`
	Event_Date  time.Time       `validate:"required"`
	Image_URL   string          `validate:"required"`
	Genre       string          `validate:"required"`
	Location    model.Location  `validate:"required"`
	Organizer   model.Organizer `validate:"required"`
}

type EventResponseDTO struct {
	ID          uint
	Name        string
	Description string
	Event_Date  time.Time
	Image_URL   string
	Genre       string
	Location    model.Location
	Organizer   model.Organizer
}
