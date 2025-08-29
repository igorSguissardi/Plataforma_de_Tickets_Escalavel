package controllers

import (
	"errors"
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

func (ec *TicketController) BuyTicket(c *gin.Context) {
	var order dto.Order
	if err := c.ShouldBindJSON(&order); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := ec.TicketUseCase.BuyTicket(order.TicketTypeID, order.UserID); err != nil {
		if err == errors.New("no available ticket") {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "compra realizada com sucesso"})
}

func (ec *TicketController) GetTicketsByEventID(c *gin.Context) {
	eventID := c.Param("eventID")

	tickets, err := ec.TicketUseCase.GetTicketsByEventID(eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}

// GetTicketTypesByEventID retorna os tipos de ticket (TicketTypeInfo) disponíveis para um evento
func (ec *TicketController) GetTicketTypesByEventID(c *gin.Context) {
	eventID := c.Param("eventID")

	types, err := ec.TicketUseCase.GetTicketTypesByEventID(eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, types)
}

// Função para buscar todos os tickets de um usuário
func (ec *TicketController) GetTicketsByUserID(c *gin.Context) {
	userID := c.Param("userID")
	tickets, err := ec.TicketUseCase.GetTicketsByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// build response DTOs: include ticket id and ticket type info
	resp := make([]dto.TicketWithTypeDTO, 0, len(tickets))
	for _, t := range tickets {
		resp = append(resp, dto.TicketWithTypeDTO{
			TicketID: t.ID,
			TicketType: dto.TicketTypeInfo{
				TicketTypeID: t.TicketTypeID,
				Sector:       t.Sector,
				Type:         t.Type,
				Price:        t.Price,
				EventID:      t.EventID,
				Status:       t.Status,
			},
		})
	}

	c.JSON(http.StatusOK, resp)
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
	c.JSON(http.StatusAccepted, ticket)
}
