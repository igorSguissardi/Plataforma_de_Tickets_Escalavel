// Arquivo: main.go
// Caminho: apps/fullstack/backend/tickets/cmd/main.go
// Descrição: Ponto de entrada principal da aplicação de gerenciamento de tickets.
// Configura o servidor Gin, inicializa a conexão com o banco de dados,
// configura middlewares (CORS e Métricas) e define as rotas da API.
package main

import (
	"fmt"
	"tickets/controllers"
	dbconnection "tickets/db_connection"
	"tickets/middlewares"
	"tickets/models"
	"tickets/repository"
	"tickets/usecase"

	"github.com/gin-gonic/gin"
	// Prometheus handler
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promauto"

    "time"
)

var (
    httpRequestsTotal = promauto.NewCounterVec(
        prometheus.CounterOpts{
            Name: "http_requests_total",
            Help: "Total de requisições recebidas por endpoint e método",
        },
        []string{"path", "method"},
    )

    httpRequestDuration = promauto.NewHistogramVec(
        prometheus.HistogramOpts{
            Name:    "http_request_duration_seconds",
            Help:    "Duração das requisições HTTP",
            Buckets: prometheus.DefBuckets,
        },
        []string{"path", "method"},
    )

    dbErrors = promauto.NewCounter(
        prometheus.CounterOpts{
            Name: "db_errors_total",
            Help: "Número total de erros no banco",
        },
    )
)
// MetricsMiddleware é um middleware Gin que rastreia o total de requisições HTTP
// e a duração de cada requisição, exportando as métricas para o Prometheus.
//
// Retorno: gin.HandlerFunc. O handler do middleware.

func MetricsMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        c.Next()
        duration := time.Since(start).Seconds()

        path := c.FullPath()
        if path == "" {
            path = "unmatched"
        }

        httpRequestsTotal.WithLabelValues(path, c.Request.Method).Inc()
        httpRequestDuration.WithLabelValues(path, c.Request.Method).Observe(duration)
    }
}

// CORSMiddleware configura os cabeçalhos de Cross-Origin Resource Sharing (CORS)
// para permitir requisições de diferentes origens (atualmente, qualquer origem "*").
//
// Retorno: gin.HandlerFunc. O handler do middleware.
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

// main inicializa o servidor web, configura as rotas e conecta ao banco de dados.
func main() {
	// Cria uma instância do servidor Gin
	server := gin.Default()

	// Adiciona middleware CORS
	server.Use(CORSMiddleware())
	server.Use(MetricsMiddleware())

	// Expondo métricas Prometheus
	server.GET("/metrics", gin.WrapH(promhttp.Handler()))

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
	fmt.Println("TESTE")
	// Rotas HTTP para gerenciamento de tickets
	server.GET("/tickets/event/:eventID", TicketController.GetTicketsByEventID)                  // Buscar tickets por evento
	server.GET("/tickets/event/:eventID/types", TicketController.GetTicketTypesByEventID)        // Buscar tipos de ticket por evento
	server.GET("/tickets/inventory/:eventID", TicketController.GetInventoryByEvent)              // Inventário por evento (disponibilidade por ticket_type_id)
	server.GET("/tickets/user/:userID", TicketController.GetTicketsByUserID)                     // Buscar tickets por usuário
	server.GET("/tickets/:id", TicketController.GetTicketByID)                                   // Buscar ticket por ID
	server.GET("/tickets/ticketTypeId/:ticketTypeId", TicketController.GetTicketsByTicketTypeId) // Busca por todos os ingressos de um TicketTypeId

	// Rotas protegidas por autenticação
	authorized := server.Group("/")
	authorized.Use(middlewares.AuthenticationMiddleware)
	// Estas serão rotas protegidas, na próxima sprint estarão funcionando com o middleware
	server.POST("/reserveTicket", TicketController.ReserveTicket)               // Realizar compra de ticket
	server.POST("/createTickets", TicketController.CreateTickets)       // Criar múltiplos tickets
	server.POST("/tickets/:id/release", TicketController.ReleaseTicket) // Liberar ticket para available
	// Inicia o servidor na porta 8001
	server.Run(":8001")
}
