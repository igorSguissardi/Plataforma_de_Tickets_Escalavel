package repository

import (
	"events/model"

	"gorm.io/gorm"
)

// LocationRepository é responsável pelas operações de banco de dados para a entidade Location.
type LocationRepository struct {
	dbConnection *gorm.DB
}

// NewLocationRepository cria uma nova instância de LocationRepository.
func NewLocationRepository(db *gorm.DB) LocationRepository {
	return LocationRepository{
		dbConnection: db,
	}
}

// CreateLocation insere uma nova localização no banco de dados.
func (ur *LocationRepository) CreateLocation(location model.Location) model.Location {
	ur.dbConnection.Create(&location)
	return location
}

// FindById busca uma localização pelo seu ID no banco de dados.
func (ur *LocationRepository) FindById(id uint) (model.Location, error) {
	var location model.Location
	result := ur.dbConnection.First(&location, id)
	if result.Error != nil {
		return model.Location{}, result.Error
	}
	return location, nil
}
