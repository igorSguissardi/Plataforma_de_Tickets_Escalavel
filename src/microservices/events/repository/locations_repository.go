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
