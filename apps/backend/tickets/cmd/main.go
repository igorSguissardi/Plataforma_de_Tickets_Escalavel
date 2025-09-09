package main

import (
	"tickets/controllers"
	dbconnection "tickets/db_connection"
	"tickets/metrics"
	"tickets/models"
	"tickets/repository"
	"tickets/usecase"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// main inicializa o servidor web, configura as rotas e conecta ao banco de dados.
func main() {
	// Cria uma instância do servidor Gin
	server := gin.Default()

	// Adiciona middleware do Prometheus para coletar métricas
	server.Use(metrics.PrometheusMiddleware())

	// Inicia monitoramento de CPU
	metrics.StartCPUMonitoring()

	// Conecta ao banco de dados PostgreSQL
	db, err := dbconnection.ConnectDB()
	if err != nil {
		panic("Falha ao conectar ao banco de dados!")
	}

	// Cria repositório, use case e controller de tickets
	TicketRepository := repository.NewTicketRepository(db)
	TicketUseCase := usecase.NewTicketUseCase(TicketRepository)
	TicketController := controllers.NewTicketController(TicketUseCase)

	// Cria a tabela de tickets se não existir
	db.AutoMigrate(&models.Ticket{})

	// IMPORTANTE: Endpoint de métricas para o Prometheus - Requisito do professor
	server.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// Rotas HTTP para gerenciamento de tickets
	server.POST("/createTickets", TicketController.CreateTickets)                         // Criar múltiplos tickets
	server.GET("/tickets/event/:eventID", TicketController.GetTicketsByEventID)           // Buscar tickets por evento
	server.GET("/tickets/event/:eventID/types", TicketController.GetTicketTypesByEventID) // Buscar tipos de ticket por evento
	server.GET("/tickets/user/:userID", TicketController.GetTicketsByUserID)              // Buscar tickets por usuário
	server.GET("/tickets/:id", TicketController.GetTicketByID)                            // Buscar ticket por ID
	server.POST("/buyTicket", TicketController.BuyTicket)                                 // Realizar compra de ticket

	// Inicia o servidor na porta 8001
	server.Run(":8001")
}
