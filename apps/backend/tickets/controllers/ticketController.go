package controllers

import (
	"net/http"
	"tickets/dto"
	"tickets/usecase"

	"github.com/gin-gonic/gin"
)

type TicketController struct {
	TicketUseCase usecase.TicketUseCase
}

func NewTicketController(ticketUseCase usecase.TicketUseCase) TicketController {
	return TicketController{TicketUseCase: ticketUseCase}
}

func (ec *TicketController) CreateTickets(c *gin.Context) {
	var ticketDTO []dto.TicketCreateDTO

	if err := c.ShouldBindJSON(&ticketDTO); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	createdTickets, err := ec.TicketUseCase.CreateTickets(ticketDTO)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, createdTickets)
}
