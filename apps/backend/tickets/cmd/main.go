package main

import (
	"tickets/controllers"
	dbconnection "tickets/db_connection"
	"tickets/models"
	"tickets/repository"
	"tickets/usecase"

	"github.com/gin-gonic/gin"
)

func main() {
	server := gin.Default()

	db, err := dbconnection.ConnectDB()
	if err != nil {
		panic("Falha ao conectar ao banco de dados!")
	}

	TicketRepository := repository.NewTicketRepository(db)
	TicketUseCase := usecase.NewTicketUseCase(TicketRepository)
	TicketController := controllers.NewTicketController(TicketUseCase)
	db.AutoMigrate(&models.Ticket{})
	server.POST("/createTickets", TicketController.CreateTickets)
	server.GET("/tickets/event/:eventID", TicketController.GetTicketsByEventID)
	server.GET("/tickets/event/:eventID/types", TicketController.GetTicketTypesByEventID)
	server.GET("/tickets/user/:userID", TicketController.GetTicketsByUserID)
	server.GET("/tickets/:id", TicketController.GetTicketByID)
	server.POST("/buyTicket", TicketController.BuyTicket)

	server.Run(":8001")
}
