package controllers

import (
	"tickets/dto"
	"tickets/models"
	"tickets/usecase"
)


type TicketController struct {
	TicketUseCase usecase.TicketUseCase
}

func NewTicketController(ticketUseCase usecase.TicketUseCase) TicketController {
	return TicketController{TicketUseCase: ticketUseCase}
}

func (ec *TicketController) CreateTickets(ticketDTO dto.TicketCreateDTO) ([]models.Ticket, error) {
	createdTickets, err := ec.TicketUseCase.CreateTickets(ticketDTO)
	if err != nil {
		return nil, err
	}
	return createdTickets, nil
}
