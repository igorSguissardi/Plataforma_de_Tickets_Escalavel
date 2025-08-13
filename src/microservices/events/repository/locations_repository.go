package repository

import (
	"events/model"

	"gorm.io/gorm"
)

type LocationRepository struct {
	dbConnection *gorm.DB
}

func NewLocationRepository(db *gorm.DB) LocationRepository {
	return LocationRepository{
		dbConnection: db,
	}
}

func (ur *LocationRepository) CreateLocation(location model.Location) model.Location {
	ur.dbConnection.Create(&location)
	return location
}

func (ur *LocationRepository) FindById(id uint) (model.Location, error) {
	var location model.Location
	result := ur.dbConnection.First(&location, id)
	if result.Error != nil {
		return model.Location{}, result.Error
	}
	return location, nil
}
