// Package controllers contém os controladores responsáveis por lidar com
// as requisições HTTP e interagir com os casos de uso (usecases).
package controllers

import (
	"net/http"
	"tickets/dto"
	"tickets/usecase"

	"strconv"

	"github.com/gin-gonic/gin"
)

// TicketController é o controlador responsável por lidar com operações
// relacionadas a Tickets, como criação, compra e consulta.
type TicketController struct {
	TicketUseCase usecase.TicketUseCase
}

// NewTicketController cria uma nova instância de TicketController.
//
// Parâmetros:
//   - ticketUseCase: instância de TicketUseCase para aplicar regras de negócio.
//
// Retorno:
//   - TicketController configurado.
func NewTicketController(ticketUseCase usecase.TicketUseCase) TicketController {
	return TicketController{TicketUseCase: ticketUseCase}
}

// CreateTickets cria múltiplos tickets a partir de um slice de DTOs recebidos via JSON.
//
// Request body esperado: []dto.TicketCreateDTO
//
// Responses:
//   - 201: lista de tickets criados com sucesso.
//   - 400: erro de binding no JSON.
//   - 500: erro interno ao criar tickets.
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

// BuyTicket processa a compra de um ticket para um usuário.
//
// Request body esperado: dto.Order (contendo TicketTypeID e UserID)
//
// Responses:
//   - 200: compra realizada com sucesso.
//   - 400: erro de binding no JSON.
//   - 404: nenhum ticket disponível para o tipo solicitado.
//   - 500: erro interno ao processar a compra.
func (ec *TicketController) ReserveTicket(c *gin.Context) {
	var order dto.Order
	if err := c.ShouldBindJSON(&order); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	id, err := ec.TicketUseCase.ReserveTicket(order.TicketTypeID, order.UserID)
	if err != nil {
		if err.Error() == "no available ticket" {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "compra realizada com sucesso", "ticket_id": id})
}

// GetTicketsByEventID retorna todos os tickets associados a um evento específico.
//
// Parâmetros de rota:
//   - eventID: identificador do evento.
//
// Responses:
//   - 200: lista de tickets do evento.
//   - 500: erro interno ao buscar tickets.
func (ec *TicketController) GetTicketsByEventID(c *gin.Context) {
	eventID := c.Param("eventID")

	tickets, err := ec.TicketUseCase.GetTicketsByEventID(eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}

// GetTicketTypesByEventID retorna os tipos de tickets disponíveis para um evento.
//
// Parâmetros de rota:
//   - eventID: identificador do evento.
//
// Responses:
//   - 200: lista de tipos de tickets (TicketTypeInfo).
//   - 500: erro interno ao buscar os tipos.
func (ec *TicketController) GetTicketTypesByEventID(c *gin.Context) {
	eventID := c.Param("eventID")

	types, err := ec.TicketUseCase.GetTicketTypesByEventID(eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, types)
}

// GetTicketsByUserID retorna todos os tickets de um usuário, incluindo informações
// detalhadas do tipo de ticket.
//
// Parâmetros de rota:
//   - userID: identificador do usuário.
//
// Responses:
//   - 200: lista de tickets com informações de tipo.
//   - 500: erro interno ao buscar tickets do usuário.
func (ec *TicketController) GetTicketsByUserID(c *gin.Context) {
	userID := c.Param("userID")
	tickets, err := ec.TicketUseCase.GetTicketsByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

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

// GetTicketByID retorna um ticket específico a partir do seu ID.
//
// Parâmetros de rota:
//   - id: identificador único do ticket.
//
// Responses:
//   - 202: ticket encontrado com sucesso.
//   - 400: ID inválido.
//   - 500: erro interno ao buscar o ticket.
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

// GetTicketsByTicketTypeId retorna todos os tickets associados a um determinado tipo de ticket (TicketTypeID).
//
// Parâmetros de rota:
//   - ticketTypeId: identificador único do tipo de ticket.
//
// Responses:
//   - 200: Número de tickets encontrados.
//   - 404: nenhum ticket encontrado para o TicketTypeID informado.
//   - 500: erro interno ao buscar tickets.
func (ec *TicketController) GetTicketsByTicketTypeId(c *gin.Context) {
	typeIdParam := c.Param("ticketTypeId")

	count, err := ec.TicketUseCase.GetTicketsByTicketTypeId(typeIdParam)
	if err != nil {
		if err.Error() == "no tickets for this TicketTypeId" {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"available_tickets": count})
}

// BuyTicket mantém compatibilidade com o nome usado nas rotas; delega para ReserveTicket.
func (ec *TicketController) BuyTicket(c *gin.Context) {
	ec.ReserveTicket(c)
}

// GetInventoryByEvent retorna o inventário (contagem disponível por ticket_type_id) para um evento.
func (ec *TicketController) GetInventoryByEvent(c *gin.Context) {
	eventID := c.Param("eventID")
	items, err := ec.TicketUseCase.GetInventoryByEvent(eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, items)
}

// ReleaseTicketHandler libera um ticket reservado/vendido de volta para disponível.
func (ec *TicketController) ReleaseTicket(c *gin.Context) {
	idParam := c.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	if err := ec.TicketUseCase.ReleaseTicket(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "ticket released to available"})
}
