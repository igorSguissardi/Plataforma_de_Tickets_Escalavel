package controllers

import (
	"net/http"
	"tickets/dto"
	"tickets/usecase"

	"strconv"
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

// Função para buscar todos os tickets de um evento
func (ec *TicketController) GetTicketsByEventID(c *gin.Context) {
	eventID := c.Param("eventID")

	tickets, err := ec.TicketUseCase.GetTicketsByEventID(eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, tickets)
}

// Função para buscar todos os tickets de um usuário
func (ec *TicketController) GetTicketsByUserID(c *gin.Context) {
	userID := c.Param("userID")

	tickets, err := ec.TicketUseCase.GetTicketsByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, tickets)
}

// Função para buscar um ticket por ID
func (ec *TicketController) GetTicketByID(c *gin.Context) {
    idParam := c.Param("id")

    id, err := strconv.ParseUint(idParam, 10, 32)
	
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
        return
    }

    ticket, err := ec.TicketUseCase.GetTicketByID(uint(id))
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, ticket)
}
