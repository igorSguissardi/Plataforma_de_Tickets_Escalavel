package controller

// Package controller define os controladores responsáveis por lidar com as requisições HTTP do microsserviço de reservas.
//
// O `BookingController` implementa os handlers da API relacionados à criação de sessões de reserva,
// adição e remoção de ingressos do carrinho e checkout de compra.


import (
	"booking-microservice/dto"
	"booking-microservice/models"
	"booking-microservice/usecase"
	"net/http"

	"github.com/gin-gonic/gin"
)

// BookingController coordena a comunicação entre as rotas HTTP e a camada de casos de uso (usecase).
//
// Ele contém os métodos responsáveis por receber as requisições do cliente,
// validar os dados de entrada, delegar a lógica de negócio ao `BookingUsecase`,
// e retornar as respostas apropriadas em formato JSON.


type BookingController struct {
	BookingUsecase usecase.BookingUsecase
}

func NewBookingController(bu usecase.BookingUsecase) BookingController {
	return BookingController{
		BookingUsecase: bu,
	}
}

func (bc *BookingController) CreateSession(ctx *gin.Context) {
	var req models.BookingSession
	err := ctx.ShouldBindJSON(&req)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	err = bc.BookingUsecase.CreateSession(req)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusAccepted, gin.H{"message": "sessao criada com sucesso", "data": req})
}

func (bc *BookingController) AddToCart(ctx *gin.Context) {
    // 1. EXTRAIR E VALIDAR O TOKEN DA FILA
	queueToken := ctx.GetHeader("X-Queue-Token")
	if queueToken == "" {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "X-Queue-Token header is required"})
		return
	}

	isValid, err := bc.BookingUsecase.ValidateQueueToken(queueToken)
	if err != nil || !isValid {
		ctx.JSON(http.StatusForbidden, gin.H{"error": "invalid or expired queue token"})
		return
	}

    // 2. SE FOR VÁLIDO, CONTINUA O PROCESSO
	type payload struct {
		Ticket_Type_Id string `json:"ticket_type_id"`
		User_Id        string `json:"user_id"`
		Session_Id     string `json:"session_id"`
	}

	var cartPayload payload
	err = ctx.ShouldBindJSON(&cartPayload)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	order := dto.Order{
		Ticket_Type_Id: cartPayload.Ticket_Type_Id,
		User_Id:        cartPayload.User_Id,
	}
	err = bc.BookingUsecase.AddToCart(order, cartPayload.Session_Id)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusAccepted, gin.H{"message": "ingresso adicionado ao carrinho"})
}

func (bc *BookingController) RemoveFromCart(ctx *gin.Context) {
	type payload struct {
		Ticket_Id  string `json:"ticket_id"`
		User_Id    string `json:"user_id"`
		Session_Id string `json:"session_id"`
	}
	var ticket payload
	err := ctx.ShouldBindJSON(&ticket)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	err = bc.BookingUsecase.RemoveFromCart(ticket.Ticket_Id, ticket.Session_Id)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusAccepted, gin.H{"message": "ingresso removido do carrinho"})
}

func (bc *BookingController) Checkout(ctx *gin.Context) {
	sessionID := ctx.Param("sessionID")
	resp, err := bc.BookingUsecase.Checkout(sessionID)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, gin.H{"payment_response": resp})
}
