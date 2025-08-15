package main

import (
	"events/controller"
	dbconnection "events/db_connection"
	"events/model"
	"events/repository"
	"events/usecase"
	"fmt"

	"github.com/gin-gonic/gin"
)

var allowedOrigins = map[string]bool{
	"http://localhost:88": true,
}

// CORSMiddleware configura CORS corretamente sem usar * quando há credentials
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		if allowedOrigins[origin] {
			c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
		}
		c.Writer.Header().Set("Vary", "Origin")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, Authorization, accept, origin, Cache-Control, X-Requested-With")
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

	dbConnection, err := dbconnection.ConnectDB()
	if err != nil {
		panic(err)
	}
	EventRepository := repository.NewEventRepository(dbConnection)
	LocationRepository := repository.NewLocationRepository(dbConnection)
	OrganizerRepository := repository.NewOrganizerRepository(dbConnection)
	LocationUsecase := usecase.NewLocationUsecase(LocationRepository)
	OrganizerUsecase := usecase.NewOrganizerUsecase(OrganizerRepository)
	EventUsecase := usecase.NewEventUsecase(EventRepository, LocationUsecase, OrganizerUsecase)
	EventController := controller.NewEventController(EventUsecase)

	server.POST("/event", EventController.CreateEvent)
	server.GET("/events/:id", EventController.FindEventById)
	server.GET("/events", EventController.ListAllEvent)
	fmt.Println(dbConnection)
	dbConnection.AutoMigrate(&model.Event{}, &model.Location{}, &model.Organizer{})
	server.Run(":8000")
}
