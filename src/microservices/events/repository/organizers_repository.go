package repository

import (
	"events/model"

	"gorm.io/gorm"
)

type OrganizerRepository struct {
	dbConnection *gorm.DB
}

func NewOrganizerRepository(db *gorm.DB) OrganizerRepository {
	return OrganizerRepository{
		dbConnection: db,
	}
}

func (ur *OrganizerRepository) CreateOrganizer(organizer model.Organizer) model.Organizer {
	ur.dbConnection.Create(&organizer)
	return organizer
}

func (or *OrganizerRepository) FindOrganizerById(id uint) model.Organizer {
	var organizer model.Organizer
	or.dbConnection.First(&organizer, id)
	return organizer
}
