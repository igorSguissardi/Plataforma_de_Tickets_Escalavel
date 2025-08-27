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

// Função para buscar todos os tickets de um evento
func (ur *TicketRepository) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	var tickets []models.Ticket
	if err := ur.dbconnection.Where("event_id = ?", eventID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

// Função para buscar todos os tickets de um usuário
func (ur *TicketRepository) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	var tickets []models.Ticket
	if err := ur.dbconnection.Where("user_id = ?", userID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

// Função para buscar um ticket por ID
func (ur *TicketRepository) GetTicketByID(id uint) (models.Ticket, error) {
	var ticket models.Ticket
	if err := ur.dbconnection.First(&ticket, id).Error; err != nil {
		return models.Ticket{}, err
	}
	return ticket, nil
}

