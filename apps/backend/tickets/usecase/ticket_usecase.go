package usecase

import (
	"tickets/dto"
	"tickets/models"
	"tickets/repository"
)

type TicketUseCase struct {
	ticketRepository repository.TicketRepository
}

func NewTicketUseCase(ticketRepo repository.TicketRepository) TicketUseCase {
	return TicketUseCase{ticketRepository: ticketRepo}
}

func (eu *TicketUseCase) CreateTickets(ticketDTO []dto.TicketCreateDTO) ([]models.Ticket, error) {
	var tickets []models.Ticket

	for _, dto := range ticketDTO {
		for i := 0; i < dto.Quantity; i++ {
			tickets = append(tickets, models.Ticket{
				Sector:      dto.Sector,
				Type:        dto.Type,
				Price:       dto.Price,
				Description: dto.Description,
				EventID:     dto.EventID,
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
