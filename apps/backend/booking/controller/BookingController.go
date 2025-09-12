package controller

import (
	"booking-microservice/dto"
	"booking-microservice/models"
	"booking-microservice/usecase"
	"net/http"

	"github.com/gin-gonic/gin"
)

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
	type payload struct {
		Ticket_Type_Id string
		User_Id        string
		Session_Id     string
	}

	var cartPayload payload
	err := ctx.ShouldBindBodyWithJSON(&cartPayload)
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
	ctx.JSON(http.StatusAccepted, gin.H{"message": "ingresso adicionado ao carrinho", "data": cartPayload})
}

func (bc *BookingController) RemoveFromCart(ctx *gin.Context) {
	var ticket dto.CartDTO
	err := ctx.ShouldBindBodyWithJSON(&ticket)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	err = bc.BookingUsecase.RemoveFromCart(ticket.Ticket_Type_Id, ticket.Session_Id)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusAccepted, gin.H{"message": "ingresso removido do carrinho", "data": ticket})
}
