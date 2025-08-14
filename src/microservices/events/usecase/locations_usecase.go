package usecase

import (
	"events/model"
	"events/repository"
)

// LocationUsecase encapsula a lógica de negócios para localizações.
type LocationUsecase struct {
	LocationRepository repository.LocationRepository
}

// NewLocationUsecase cria uma nova instância de LocationUsecase.
func NewLocationUsecase(LocationRepository repository.LocationRepository) LocationUsecase {
	return LocationUsecase{
		LocationRepository: LocationRepository,
	}
}

// CreateLocation cria uma nova localização e retorna seu ID.
func (uu *LocationUsecase) CreateLocation(Location model.Location) uint {
	location := uu.LocationRepository.CreateLocation(Location)
	return location.ID
}

// GetLocationById busca uma localização pelo seu ID.
func (lu *LocationUsecase) GetLocationById(id uint) (model.Location, error) {
	location, err := lu.LocationRepository.FindById(id)
	if err != nil {
		return model.Location{}, nil
	}
	return location, nil
}
