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
	server.Use(CORSMiddleware())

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
