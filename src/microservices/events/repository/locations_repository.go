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

func (ur *LocationRepository) FindById(id uint) model.Location {
	var location model.Location
	ur.dbConnection.First(&location, id)
	return location
}
