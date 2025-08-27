package usecase

import (
	"errors"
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

func (eu *TicketUseCase) CreateTickets(ticketDTO dto.TicketCreateDTO) ([]models.Ticket, error) {
	var tickets []models.Ticket

	for i := 0; i < ticketDTO.Quantity; i++ {
		tickets = append(tickets, models.Ticket{
			Sector:      ticketDTO.Sector,
			Type:        ticketDTO.Type,
			Price:       ticketDTO.Price,
			Description: ticketDTO.Description,
			EventID:     ticketDTO.EventID,
		})
	}

	createdTickets, err := eu.ticketRepository.CreateTickets(tickets)
	if err != nil {
		return nil, err
	}

	return createdTickets, nil
}
