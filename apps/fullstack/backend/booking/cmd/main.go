package main

// Package main inicializa e executa o microsserviço de reservas (Booking Microservice).
//
// Este serviço é responsável por gerenciar sessões de compra, adicionar ou remover ingressos do carrinho,
// processar o checkout e expor métricas de desempenho e uso via Prometheus.
//
// O microsserviço utiliza o framework Gin para construção da API HTTP e integra com
// módulos internos de conexão, repositório, casos de uso e controladores.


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

// Métricas Prometheus
//
// As variáveis abaixo definem contadores e histogramas utilizados para monitorar
// o desempenho e a quantidade de requisições do serviço.
//
// - httpRequestsTotal: total de requisições HTTP recebidas, categorizadas por endpoint e método.
// - httpRequestDuration: duração das requisições HTTP em segundos.
// - dbErrors: total de erros de banco de dados ocorridos durante a execução do serviço.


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
