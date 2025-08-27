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

func (ec *TicketController) CreateTicket(ticketDTO dto.TicketCreateDTO) (models.Ticket, error) {
	createdTicket, err := ec.TicketUseCase.CreateTicket(ticketDTO)
	if err != nil {
		return models.Ticket{}, err
	}
	return createdTicket, nil
}