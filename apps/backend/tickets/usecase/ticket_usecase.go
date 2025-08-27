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
