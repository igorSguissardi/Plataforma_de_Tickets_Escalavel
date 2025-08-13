package controller

import (
	"events/dto"
	"events/usecase"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type EventController struct {
	EventUsecase usecase.EventUsecase
}

func NewEventController(eventUsecase usecase.EventUsecase) EventController {
	return EventController{
		EventUsecase: eventUsecase,
	}
}

func (ec *EventController) CreateEvent(ctx *gin.Context) {
	var eventDTO dto.EventCreationDTO
	err := ctx.BindJSON(&eventDTO)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	event := ec.EventUsecase.CreateEvent(eventDTO)
	ctx.JSON(http.StatusCreated, event)

}

func (ec *EventController) FindEventById(ctx *gin.Context) {
	id_str := ctx.Param("id")
	id_num, err := strconv.Atoi(id_str)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	event := ec.EventUsecase.GetEventById(uint(id_num))
	ctx.JSON(http.StatusOK, event)

}
