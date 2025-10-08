package main

/*
Package main é o ponto de entrada do microsserviço de eventos.

Este serviço é responsável por gerenciar eventos através de uma API REST,
incluindo operações de criação, listagem, busca e exclusão de eventos.
Utiliza DynamoDB como banco de dados e expõe métricas Prometheus para monitoramento.

Arquitetura:
  - Controller: Gerencia requisições HTTP
  - UseCase: Contém lógica de negócio
  - Repository: Abstração de acesso ao banco de dados
  - Middleware: CORS e métricas Prometheus

Porta padrão: 8000
*/

import (
	"events/controller"
	dbconnection "events/db_connection"
	"events/repository"
	"events/usecase"
	
	"github.com/gin-gonic/gin"
	// Prometheus handler
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promauto"

    "time"
)

// Métricas Prometheus para monitoramento do serviço

// httpRequestsTotal conta o número total de requisições HTTP recebidas,
// segmentado por endpoint (path) e método HTTP (GET, POST, etc.)
// httpRequestDuration mede a duração em segundos de cada requisição HTTP,
// usando buckets padrão do Prometheus para criar histogramas de latência
// dbErrors conta o número total de erros ocorridos em operações com o banco de dados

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

	dynamoClient, err := dbconnection.ConnectDynamoDB()
	if err != nil {
		panic(err)
	}

	EventRepository := repository.NewEventRepository(dynamoClient)
	EventUsecase := usecase.NewEventUsecase(EventRepository)
	EventController := controller.NewEventController(EventUsecase)
	server.POST("/upload", EventController.UploadFile)
	server.DELETE("/events/:id", EventController.DeleteEvent)
	server.GET("/events", EventController.ListAllEvent)
	server.POST("/event", EventController.CreateEvent)
	server.GET("/events/:id", EventController.FindEventById)
	server.Run(":8000")
}
