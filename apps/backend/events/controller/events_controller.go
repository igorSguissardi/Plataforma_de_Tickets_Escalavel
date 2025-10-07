package controller
/*
Package controller implementa a camada de controle HTTP do microsserviço de eventos.

Este pacote contém os handlers HTTP que processam requisições relacionadas a eventos,
fazendo a validação de entrada, delegando lógica de negócio ao usecase e formatando
as respostas HTTP adequadas.

Responsabilidades:
  - Receber e validar requisições HTTP
  - Converter JSON para DTOs
  - Delegar operações para a camada de usecase
  - Retornar respostas HTTP apropriadas com códigos de status corretos
  - Tratar erros e validações de forma user-friendly
*/

import (
	"events/dto"
	"events/usecase"
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)
// EventController gerencia as requisições HTTP relacionadas a eventos.
//
// Atua como intermediário entre a API REST e a camada de casos de uso,
// sendo responsável por:
//   - Parsing e validação de requisições HTTP
//   - Invocação dos casos de uso apropriados
//   - Formatação de respostas HTTP com status codes adequados
//
// Campos:
//   EventUsecase: Interface para executar operações de negócio sobre eventos
type EventController struct {
	EventUsecase usecase.IEventUsecase
}

// NewEventController cria uma nova instância de EventController.
func NewEventController(eventUsecase usecase.IEventUsecase) EventController {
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

func (ec *EventController) UploadFile(ctx *gin.Context) {
	file, err := ctx.FormFile("file")
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err})
		return
	}
	src, err := file.Open()
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err})
		return
	}
	defer src.Close()
	url, err := ec.EventUsecase.UploadUsecase(file.Filename, src)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"url": url})
}

// FindEventById busca um evento pelo seu ID.
// O ID é passado como um parâmetro na URL.
func (ec *EventController) FindEventById(ctx *gin.Context) {
	id_str := ctx.Param("id")
	event, err := ec.EventUsecase.GetEventById(id_str)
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

func (ec *EventController) DeleteEvent(ctx *gin.Context) {
	id_str := ctx.Param("id")
	err := ec.EventUsecase.DeleteEvent(id_str)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "erro ao deletar evento"})
		return
	}
	ctx.JSON(200, gin.H{"message": "evento deletado com sucesso"})
}
