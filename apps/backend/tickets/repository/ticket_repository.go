package repository

import (
	"log"
	"tickets/models"

	"gorm.io/gorm"
)

type TicketRepository struct {
	dbconnection *gorm.DB
}

func NewTicketRepository(db *gorm.DB) TicketRepository {
	return TicketRepository{dbconnection: db}
}

func (ur *TicketRepository) CreateTickets(tickets []models.Ticket) ([]models.Ticket, error) {
	if len(tickets) == 0 {
		return []models.Ticket{}, nil
	}

	log.Printf("Creating %d tickets\n", len(tickets))

	if err := ur.dbconnection.CreateInBatches(&tickets, 100).Error; err != nil {
		return nil, err
	}

	return tickets, nil
}
