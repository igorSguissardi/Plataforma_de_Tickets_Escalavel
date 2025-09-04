package main

import (
	"events/controller"
	dbconnection "events/db_connection"
	"events/middlewares"
	"events/repository"
	"events/usecase"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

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
	_ = godotenv.Load()
	server.Use(CORSMiddleware())

	dynamoClient, err := dbconnection.ConnectDynamoDB()
	if err != nil {
		panic(err)
	}

	EventRepository := repository.NewEventRepository(dynamoClient)
	EventUsecase := usecase.NewEventUsecase(EventRepository)
	EventController := controller.NewEventController(EventUsecase)

	// Public
	server.GET("/events", EventController.ListAllEvent)
	server.GET("/events/:id", EventController.FindEventById)

	// Protected
	protected := server.Group("/")
	protected.Use(middlewares.AuthenticationMiddleware)
	{
		protected.POST("/upload", EventController.UploadFile)
		protected.POST("/event", EventController.CreateEvent)
		protected.DELETE("/events/:id", EventController.DeleteEvent)
	}
	server.Run(":8000")
}
