package main

import (
	"booking-microservice/connection"
	"booking-microservice/controller"
	"booking-microservice/dto"
	"booking-microservice/repository"
	"booking-microservice/usecase"
	"fmt"

	"github.com/gin-gonic/gin"
	// Add Prometheus HTTP handler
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

// Middleware para medir tempo e contar requests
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
// main é a função de entrada para o microsserviço de eventos.
// Ela inicializa a conexão com o banco de dados, configura as dependências (repositórios, casos de uso, controladores),
// define as rotas da API e inicia o servidor HTTP.
// CORSMiddleware configura CORS para permitir requisições do frontend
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

// main é a função de entrada para o microsserviço de eventos.
// Ela inicializa a conexão com o banco de dados, configura as dependências (repositórios, casos de uso, controladores),
// define as rotas da API e inicia o servidor HTTP.
func main() {
	server := gin.Default()

	// Adiciona middleware CORS
	server.Use(CORSMiddleware())
	server.Use(MetricsMiddleware())

	// Expondo métricas Prometheus
	server.GET("/metrics", gin.WrapH(promhttp.Handler()))

	memoryDB := connection.ConnectMemoryDB()
	repository := repository.NewBookingRepository(memoryDB)
	usecase := usecase.NewBookingUsecase(repository)
	controller := controller.NewBookingController(usecase)
	order := dto.Order{
		Ticket_Type_Id: "teste1",
		User_Id:        "user1",
	}
	fmt.Println(usecase.FindTicket(order))
	server.POST("/session", controller.CreateSession)
	server.POST("/remove-from-cart", controller.RemoveFromCart)
	server.POST("/checkout/:sessionID", controller.Checkout)
	server.POST("/addToCart", controller.AddToCart)
	server.Run(":8002")
}
