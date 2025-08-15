package usecase

import (
	"events/model"
	"events/repository"
)

// OrganizerUsecase encapsula a lógica de negócios para organizadores.
type OrganizerUsecase struct {
	OrganizerRepository repository.OrganizerRepository
}

// NewOrganizerUsecase cria uma nova instância de OrganizerUsecase.
func NewOrganizerUsecase(OrganizerRepository repository.OrganizerRepository) OrganizerUsecase {
	return OrganizerUsecase{
		OrganizerRepository: OrganizerRepository,
	}
}

// CreateOrganizer cria um novo organizador e retorna seu ID.
func (uu *OrganizerUsecase) CreateOrganizer(organizer model.Organizer) uint {
	new_organizer := uu.OrganizerRepository.CreateOrganizer(organizer)
	return new_organizer.ID
}

// GetOrganizerById busca um organizador pelo seu ID.
func (ou *OrganizerUsecase) GetOrganizerById(id uint) (model.Organizer, error) {
	organizer, err := ou.OrganizerRepository.FindOrganizerById(id)
	if err != nil {
		return model.Organizer{}, err
	}
	return organizer, nil
}
