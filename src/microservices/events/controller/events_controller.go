package controller

import (
	"events/dto"
	"events/usecase"
	"fmt"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

// EventController é responsável por lidar com as requisições HTTP para eventos.
type EventController struct {
	EventUsecase usecase.EventUsecase
}

// NewEventController cria uma nova instância de EventController.
func NewEventController(eventUsecase usecase.EventUsecase) EventController {
	return EventController{
		EventUsecase: eventUsecase,
	}
}

// CreateEvent lida com a criação de um novo evento.
// Ele espera um JSON no corpo da requisição com os dados do evento.
func (ec *EventController) CreateEvent(ctx *gin.Context) {
	var validate = validator.New()
	var eventDTO dto.EventCreationDTO
	err := ctx.BindJSON(&eventDTO)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	err = validate.Struct(eventDTO)
	if err != nil {
		if validationErrors, ok := err.(validator.ValidationErrors); ok {
			var errorMessages []string

			for _, fieldError := range validationErrors {
				message := fmt.Sprintf("O valor do campo '%s' é inválido.", fieldError.Field())
				errorMessages = append(errorMessages, message)
			}

			ctx.JSON(http.StatusBadRequest, gin.H{"errors": errorMessages})
			return
		}
	}

	event, err := ec.EventUsecase.CreateEvent(eventDTO)
	fmt.Println(err)
	if err != nil && err.Error() == "esse evento já existe" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "esse evento já existe"})
		return
	} else if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "erro ao criar evento"})
		return
	}
	ctx.JSON(http.StatusCreated, event)

}

// FindEventById busca um evento pelo seu ID.
// O ID é passado como um parâmetro na URL.
func (ec *EventController) FindEventById(ctx *gin.Context) {
	id_str := ctx.Param("id")
	id_num, err := strconv.Atoi(id_str)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "você deve inserir um id válido"})
		return
	}
	event, err := ec.EventUsecase.GetEventById(uint(id_num))
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "evento não encontrado"})
		return
	}
	ctx.JSON(http.StatusOK, event)

}

// ListAllEvent lista todos os eventos cadastrados.
func (ec *EventController) ListAllEvent(ctx *gin.Context) {
	events, err := ec.EventUsecase.GetAllEvent()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "erro ao buscar eventos"})
		return
	}
	ctx.JSON(http.StatusOK, events)
}
