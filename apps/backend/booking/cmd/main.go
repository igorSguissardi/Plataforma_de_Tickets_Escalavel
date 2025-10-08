package main

// Package main é o ponto de entrada do microsserviço de reservas (booking).
// Este serviço gerencia sessões de carrinho de compras, adição/remoção de itens
// e processo de checkout para reservas de ingressos de eventos.
//
// O serviço expõe uma API REST através do framework Gin e inclui:
// - Gerenciamento de sessões de compra
// - Operações de carrinho (adicionar/remover itens)
// - Processo de checkout
// - Métricas Prometheus para observabilidade
//
// Porta padrão: 8002

import (
	"booking-microservice/connection"
	"booking-microservice/controller"
	"booking-microservice/repository"
	"booking-microservice/usecase"

	"github.com/gin-gonic/gin"
	// Add Prometheus HTTP handler
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promauto"

    "time"
)

// Métricas Prometheus para monitoramento do serviço

// httpRequestsTotal conta o número total de requisições HTTP recebidas,
// segmentadas por path (endpoint) e método HTTP (GET, POST, etc).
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
	
	server.POST("/session", controller.CreateSession)
	server.POST("/remove-from-cart", controller.RemoveFromCart)
	server.POST("/checkout/:sessionID", controller.Checkout)
	server.POST("/addToCart", controller.AddToCart)
	server.Run(":8002")
}
