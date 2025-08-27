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

func (eu *TicketUseCase) CreateTicket(ticketDTO dto.TicketCreateDTO) (models.Ticket, error) {

	ticket := models.Ticket{
		Sector:      ticketDTO.Sector,
		Type:        ticketDTO.Type,
		Price:       ticketDTO.Price,
		Description: ticketDTO.Description,
		EventID:     ticketDTO.EventID,
	}

	createdTicket := eu.ticketRepository.CreateTicket(ticket)
	return createdTicket, nil
}