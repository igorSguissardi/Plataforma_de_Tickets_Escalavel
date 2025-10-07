package controller

/*
Package controller contém os controladores (handlers) responsáveis por
receber e processar as requisições HTTP relacionadas a eventos.

Este arquivo, events_controller.go, implementa o EventController
para gerenciar operações de CRUD (Criação, Leitura, Atualização e
Exclusão) e upload de arquivos para eventos.
*/

import (
	"events/dto"
	"events/usecase"
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

// EventController é responsável por lidar com as requisições HTTP para eventos.
type EventController struct {
	EventUsecase usecase.IEventUsecase
}

// NewEventController cria uma nova instância de EventController.
func NewEventController(eventUsecase usecase.IEventUsecase) EventController {
	return EventController{
		EventUsecase: eventUsecase,
	}
}

// UploadFile lida com o upload de um arquivo (imagem/mídia) para um evento.
// Espera um arquivo no campo 'file' de um formulário multipart.
//
// Parâmetros:
//   ctx (*gin.Context): O contexto da requisição HTTP.
//
// Retorna:
//   JSON (http.StatusOK): Retorna a URL do arquivo carregado.
//   JSON (http.StatusBadRequest/http.StatusInternalServerError): Retorna um erro em caso de falha no upload ou na abertura do arquivo.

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
