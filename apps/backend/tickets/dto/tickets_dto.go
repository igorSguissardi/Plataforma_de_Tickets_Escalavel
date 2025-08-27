package dto

import (
	"tickets/models"
)

type TicketCreateDTO struct {
	Sector      string  `json:"sector" binding:"required"`
	Type        string  `json:"type" binding:"required"`
	Price       float64 `json:"price" binding:"required"`
	Description string  `json:"description" binding:"required"`
	EventID     string  `json:"event_id" binding:"required"`
	Quantity	int     `json:"quantity" binding:"required"`
}