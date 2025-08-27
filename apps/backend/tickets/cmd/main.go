package main

import (
	dbconnection "tickets/db_connection"
	"tickets/controllers"
	"tickets/repository"
	"tickets/usecase"

	"github.com/gin-gonic/gin"
)

func main() {
	server := gin.Default()

	// Usar o alias dbconnection (sem underscore!)
	db, err := dbconnection.ConnectDB()
	if err != nil {
		panic("Falha ao conectar ao banco de dados!")
	}

	TicketRepository := repository.NewTicketRepository(db)
	TicketUseCase := usecase.NewTicketUseCase(TicketRepository)
	TicketController := controllers.NewTicketController(TicketUseCase)

	// Agora CreateTickets é handler válido
	server.POST("/createTickets", TicketController.CreateTickets)
	server.Run(":8000")
}
