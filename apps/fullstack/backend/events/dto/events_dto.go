package dto

import (
	"events/model"
	"time"
)

// EventCreationDTO é o Data Transfer Object para a criação de um novo evento.
// Ele contém os dados necessários que são recebidos do cliente.
type EventCreationDTO struct {
	Name        string          `validate:"required"`
	Description string          `validate:"required"`
	Event_Date  time.Time       `validate:"required"`
	Image_URL   string          `validate:"required"`
	Genre       string          `validate:"required"`
	Location    model.Location  `validate:"required"`
	Organizer   model.Organizer `validate:"required"`
	Tickets     []model.Tickets `validate:"required"`
}

// EventResponseDTO é o Data Transfer Object para retornar informações de um evento.
// Ele estrutura os dados do evento que são enviados de volta ao cliente.
type EventResponseDTO struct {
	Id          string
	Name        string
	Description string
	Event_Date  time.Time
	Image_URL   string
	Genre       string
	Location    model.Location
	Organizer   model.Organizer
	Tickets     []model.Tickets
}
