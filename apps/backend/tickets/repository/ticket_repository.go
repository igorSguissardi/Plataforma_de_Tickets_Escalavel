package repository

import (
	"tickets/models"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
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

func (ur *TicketRepository) FindAvailableTicket(ticket_type_id, status string) (models.Ticket, error) {
	var ticket models.Ticket
	// use Where+First to fetch a single available ticket
	if err := ur.dbconnection.Where("ticket_type_id = ? AND status = ?", ticket_type_id, status).First(&ticket).Error; err != nil {
		return models.Ticket{}, err
	}
	return ticket, nil
}

func (ur *TicketRepository) BuyTicket(ticket models.Ticket, userId string) error {
	// perform the buy inside a transaction and update conditionally to avoid races
	err := ur.dbconnection.Transaction(func(tx *gorm.DB) error {
		var t models.Ticket
		// lock the row to avoid concurrent buyers (FOR UPDATE)
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("id = ? AND status = ?", ticket.ID, "available").First(&t).Error; err != nil {
			return err
		}

		// attempt to update only if still available
		res := tx.Model(&t).Where("status = ?", "available").Updates(map[string]interface{}{"user_id": userId, "status": "sold"})
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			// signal caller that the ticket was not available
			return gorm.ErrRecordNotFound
		}
		return nil
	})

	return err
}

func (ur *TicketRepository) GetTicketByID(id uint) (models.Ticket, error) {
	var ticket models.Ticket
	if err := ur.dbconnection.First(&ticket, id).Error; err != nil {
		return models.Ticket{}, err
	}
	return ticket, nil
}
