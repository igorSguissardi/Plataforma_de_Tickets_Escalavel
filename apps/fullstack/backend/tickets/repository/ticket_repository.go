package repository

import (
	"tickets/models"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// TicketRepository é responsável por gerenciar a persistência de dados
// relacionados a tickets no banco de dados.
type TicketRepository struct {
	dbconnection *gorm.DB
}

// NewTicketRepository cria uma nova instância de TicketRepository com a conexão
// de banco de dados fornecida.
func NewTicketRepository(db *gorm.DB) TicketRepository {
	return TicketRepository{dbconnection: db}
}

// CreateTickets insere múltiplos tickets no banco de dados usando batches de 100.
// Retorna os tickets criados ou erro caso ocorra algum problema.
func (ur *TicketRepository) CreateTickets(tickets []models.Ticket) ([]models.Ticket, error) {
	if len(tickets) == 0 {
		return []models.Ticket{}, nil
	}

	if err := ur.dbconnection.CreateInBatches(&tickets, 100).Error; err != nil {
		return nil, err
	}

	return tickets, nil
}

// GetTicketsByEventID busca todos os tickets associados a um evento específico.
func (ur *TicketRepository) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	var tickets []models.Ticket
	if err := ur.dbconnection.Select("id", "ticket_type_id", "status").Where("event_id = ?", eventID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

// GetTicketsByUserID busca todos os tickets adquiridos por um usuário específico.
func (ur *TicketRepository) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	var tickets []models.Ticket
	if err := ur.dbconnection.Where("user_id = ?", userID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

// FindAvailableTicket retorna um ticket disponível para um tipo específico.
// Retorna erro se não houver tickets disponíveis.
func (ur *TicketRepository) FindAvailableTicket(ticket_type_id, status string) (models.Ticket, error) {
	var ticket models.Ticket
	if err := ur.dbconnection.Where("ticket_type_id = ? AND status = ?", ticket_type_id, status).First(&ticket).Error; err != nil {
		return models.Ticket{}, err
	}
	return ticket, nil
}

// BuyTicket realiza a compra de um ticket, atualizando o status para "sold"
// e associando o usuário. Utiliza transação e locking para evitar race conditions.
func (ur *TicketRepository) ReserveTicket(ticket models.Ticket, userId string) (uint, error) {
	var id uint
	err := ur.dbconnection.Transaction(func(tx *gorm.DB) error {
		var t models.Ticket
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ? AND status = ?", ticket.ID, "available").
			First(&t).Error; err != nil {
			return err
		}

		res := tx.Model(&t).Where("status = ?", "available").
			Updates(map[string]interface{}{"user_id": userId, "status": "reserved"})
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return gorm.ErrRecordNotFound
		}

		id = t.ID
		return nil
	})

	if err != nil {
		return 0, err
	}
	return id, nil
}

// GetTicketByID busca um ticket específico pelo seu ID.
func (ur *TicketRepository) GetTicketByID(id uint) (models.Ticket, error) {
	var ticket models.Ticket
	if err := ur.dbconnection.First(&ticket, id).Error; err != nil {
		return models.Ticket{}, err
	}
	return ticket, nil
}

// GetTicketsByTicketTypeId busca todos os tickets associados a um determinado TicketTypeID.
// Retorna o número de tickets encontrados ou erro caso a consulta falhe.
func (ur *TicketRepository) GetTicketsByTicketTypeId(ticketTypeID string, status string) ([]models.Ticket, error) {
	var tickets []models.Ticket
	if err := ur.dbconnection.Where("ticket_type_id = ? AND status = ?", ticketTypeID, status).Find(&tickets).Error; err != nil {
		return nil, err
	}

	return tickets, nil
}

// ReleaseTicket volta um ingresso reservado/vendido para disponível, removendo o user_id.
func (ur *TicketRepository) ReleaseTicket(ticketID uint) error {
	err := ur.dbconnection.Transaction(func(tx *gorm.DB) error {
		var t models.Ticket
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ?", ticketID).
			First(&t).Error; err != nil {
			return err
		}

		// Só libera se não estiver já disponível
		if t.Status == "available" {
			return nil
		}

		// Atualiza para disponível e remove associação com usuário
		res := tx.Model(&t).Updates(map[string]interface{}{"user_id": "", "status": "available"})
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return gorm.ErrRecordNotFound
		}
		return nil
	})

	return err
}
