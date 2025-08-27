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
	server.Run(":8000")
}
