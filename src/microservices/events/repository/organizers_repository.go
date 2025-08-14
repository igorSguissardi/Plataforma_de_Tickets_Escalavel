package repository

import (
	"events/model"

	"gorm.io/gorm"
)

// OrganizerRepository é responsável pelas operações de banco de dados para a entidade Organizer.
type OrganizerRepository struct {
	dbConnection *gorm.DB
}

// NewOrganizerRepository cria uma nova instância de OrganizerRepository.
func NewOrganizerRepository(db *gorm.DB) OrganizerRepository {
	return OrganizerRepository{
		dbConnection: db,
	}
}

// CreateOrganizer insere um novo organizador no banco de dados.
func (ur *OrganizerRepository) CreateOrganizer(organizer model.Organizer) model.Organizer {
	ur.dbConnection.Create(&organizer)
	return organizer
}

// FindOrganizerById busca um organizador pelo seu ID no banco de dados.
func (or *OrganizerRepository) FindOrganizerById(id uint) (model.Organizer, error) {
	var organizer model.Organizer
	result := or.dbConnection.First(&organizer, id)
	if result.Error != nil {
		return model.Organizer{}, result.Error
	}
	return organizer, nil
}
