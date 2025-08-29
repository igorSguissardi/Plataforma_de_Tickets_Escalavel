package usecase

import (
	"errors"
	"tickets/dto"
	"tickets/models"
	"tickets/repository"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type TicketUseCase struct {
	ticketRepository repository.TicketRepository
}

func NewTicketUseCase(ticketRepo repository.TicketRepository) TicketUseCase {
	return TicketUseCase{ticketRepository: ticketRepo}
}

func (eu *TicketUseCase) CreateTickets(ticketDTO []dto.TicketCreateDTO) ([]models.Ticket, error) {
	total := 0
	for _, d := range ticketDTO {
		if d.Quantity > 0 {
			total += d.Quantity
		}
	}

	tickets := make([]models.Ticket, 0, total)

	for _, d := range ticketDTO {
		if d.Quantity <= 0 {
			continue
		}
		ticketUUID := uuid.New().String()
		for i := 0; i < d.Quantity; i++ {
			tickets = append(tickets, models.Ticket{
				Sector:       d.Sector,
				Type:         d.Type,
				Price:        d.Price,
				EventID:      d.EventID,
				Status:       "available",
				TicketTypeID: ticketUUID,
			})
		}
	}

	createdTickets, err := eu.ticketRepository.CreateTickets(tickets)
	if err != nil {
		return nil, err
	}

	return createdTickets, nil
}

// Função para buscar todos os tickets de um evento
func (eu *TicketUseCase) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	tickets, err := eu.ticketRepository.GetTicketsByEventID(eventID)
	if err != nil {
		return nil, err
	}

	return tickets, nil
}

// GetTicketTypesByEventID retorna a lista de tipos de ticket (TicketTypeID e metadados)
// para um evento, agregando por TicketTypeID.
func (eu *TicketUseCase) GetTicketTypesByEventID(eventID string) ([]dto.TicketTypeInfo, error) {
	tickets, err := eu.ticketRepository.GetTicketsByEventID(eventID)
	if err != nil {
		return nil, err
	}

	// Agregar por TicketTypeID
	m := make(map[string]dto.TicketTypeInfo)
	for _, t := range tickets {
		if _, exists := m[t.TicketTypeID]; !exists {
			m[t.TicketTypeID] = dto.TicketTypeInfo{
				TicketTypeID: t.TicketTypeID,
				Sector:       t.Sector,
				Type:         t.Type,
				Price:        t.Price,
				EventID:      t.EventID,
				Status:       t.Status,
			}
		}
	}

	res := make([]dto.TicketTypeInfo, 0, len(m))
	for _, v := range m {
		res = append(res, v)
	}

	return res, nil
}

// Função para buscar todos os tickets de um usuário
func (eu *TicketUseCase) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	tickets, err := eu.ticketRepository.GetTicketsByUserID(userID)
	if err != nil {
		return nil, err
	}

	return tickets, nil
}

// Função para buscar um ticket por ID
func (eu *TicketUseCase) GetTicketByID(id uint) (models.Ticket, error) {
	ticket, err := eu.ticketRepository.GetTicketByID(id)
	if err != nil {
		return models.Ticket{}, err
	}

	return ticket, nil
}

func (eu *TicketUseCase) BuyTicket(ticketTypeID string, userID string) error {
	ticket, err := eu.ticketRepository.FindAvailableTicket(ticketTypeID, "available")
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return errors.New("no available ticket")
		}
		return err
	}
	if ticket == (models.Ticket{}) || ticket.ID == 0 {
		return errors.New("no available ticket")
	}
	if err := eu.ticketRepository.BuyTicket(ticket, userID); err != nil {
		return err
	}
	return nil
}
