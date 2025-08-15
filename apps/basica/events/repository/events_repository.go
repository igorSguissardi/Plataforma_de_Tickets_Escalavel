package repository

import (
	"events/model"
	"time"

	"gorm.io/gorm"
)

// EventRepository é responsável pelas operações de banco de dados para a entidade Event.
type EventRepository struct {
	dbConnection *gorm.DB
}

// NewEventRepository cria uma nova instância de EventRepository.
func NewEventRepository(db *gorm.DB) EventRepository {
	return EventRepository{
		dbConnection: db,
	}
}

// CreateEvent insere um novo evento no banco de dados.
func (ur *EventRepository) CreateEvent(event model.Event) model.Event {
	ur.dbConnection.Create(&event)
	return event
}

// FindEventById busca um evento pelo seu ID no banco de dados.
func (er *EventRepository) FindEventById(id uint) (model.Event, error) {
	var event model.Event
	result := er.dbConnection.Preload("Location").Preload("Organizer").First(&event, id)
	if result.Error != nil {
		return model.Event{}, result.Error
	}
	return event, nil
}

// FindEventByNameAndDate busca eventos por nome e data.
func (er *EventRepository) FindEventByNameAndDate(name string, date time.Time) ([]model.Event, error) {
	var users []model.Event
	result := er.dbConnection.Where(&model.Event{Name: name, Event_Date: date}).Find(&users)
	if result.Error != nil {
		return []model.Event{}, result.Error
	}
	return users, nil

}

// FindAllEvents retorna todos os eventos do banco de dados.
func (er *EventRepository) FindAllEvents() ([]model.Event, error) {
	var events []model.Event
	result := er.dbConnection.Preload("Location").Preload("Organizer").Find(&events)
	if result.Error != nil {
		return []model.Event{}, result.Error
	}
	return events, nil
}
