package usecase

import (
	"events/model"
	"events/repository"
)

type LocationUsecase struct {
	LocationRepository repository.LocationRepository
}

func NewLocationUsecase(LocationRepository repository.LocationRepository) LocationUsecase {
	return LocationUsecase{
		LocationRepository: LocationRepository,
	}
}

func (uu *LocationUsecase) CreateLocation(Location model.Location) uint {
	location := uu.LocationRepository.CreateLocation(Location)
	return location.ID
}

func (lu *LocationUsecase) GetLocationById(id uint) (model.Location, error) {
	location, err := lu.LocationRepository.FindById(id)
	if err != nil {
		return model.Location{}, nil
	}
	return location, nil
}
