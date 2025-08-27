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

func (ur *TicketRepository) CreateTickets(tickets []models.Ticket) ([]models.Ticket, error) {
	if err := ur.dbconnection.Create(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}



