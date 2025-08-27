package repository

import (
	"tickets/db_connection"
	"tickets/models"

	"gorm.io/gorm"
)

type TicketRepository struct {
	dbconnection*gorm.DB
}

func NewTicketRepository(db*gorm.DB) TicketRepository {
	return TicketRepository{dbconnection: db}
}

func (ur *TicketRepository) CreateTicket(ticket models.Ticket) models.Ticket {
	ur.dbconnection.Create(&ticket)
	return ticket
}


