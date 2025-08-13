package repository

import (
	"events/model"

	"gorm.io/gorm"
)

type EventRepository struct {
	dbConnection *gorm.DB
}

func NewEventRepository(db *gorm.DB) EventRepository {
	return EventRepository{
		dbConnection: db,
	}
}

func (ur *EventRepository) CreateEvent(event model.Event) model.Event {
	ur.dbConnection.Create(&event)
	return event
}

func (er *EventRepository) FindEventById(id uint) (model.Event, error) {
	var event model.Event
	result := er.dbConnection.First(&event, id)
	if result.Error != nil {
		return model.Event{}, result.Error
	}
	return event, nil
}
