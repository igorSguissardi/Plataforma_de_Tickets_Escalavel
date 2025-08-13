package repository

import (
	"events/model"
	"time"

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

func (er *EventRepository) FindEventByNameAndDate(name string, date time.Time) ([]model.Event, error) {
	var users []model.Event
	result := er.dbConnection.Where(&model.Event{Name: name, Event_Date: date}).Find(&users)
	if result.Error != nil {
		return []model.Event{}, result.Error
	}
	return users, nil

}

func (er *EventRepository) FindAllEvents()([]model.Event, error) {
	var events []model.Event
	result := er.dbConnection.Find(&events)
	if result.Error != nil {
		return []model.Event{}, result.Error
	}
	return events, nil
}