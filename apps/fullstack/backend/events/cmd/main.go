package main

// Métricas Prometheus usadas para monitorar o microsserviço de eventos.
//
// As métricas coletadas incluem:
//   - http_requests_total: contador de requisições HTTP por endpoint e método.
//   - http_request_duration_seconds: histograma com a duração das requisições HTTP.
//   - db_errors_total: contador de erros de banco de dados.
//
// Essas métricas são expostas no endpoint /metrics e podem ser coletadas por um servidor Prometheus.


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
// MetricsMiddleware é um middleware do Gin responsável por medir o tempo de execução
// e contabilizar as requisições HTTP recebidas.
//
// Ele registra métricas Prometheus para cada endpoint, incluindo:
//   - Quantidade de requisições por caminho e método.
//   - Duração média das requisições.
//
// Retorno:
//   - gin.HandlerFunc: função middleware a ser usada nas rotas do servidor.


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
