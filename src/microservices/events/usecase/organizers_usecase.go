package usecase

import (
	"events/model"
	"events/repository"
)

type OrganizerUsecase struct {
	OrganizerRepository repository.OrganizerRepository
}

func NewOrganizerUsecase(OrganizerRepository repository.OrganizerRepository) OrganizerUsecase {
	return OrganizerUsecase{
		OrganizerRepository: OrganizerRepository,
	}
}

func (uu *OrganizerUsecase) CreateOrganizer(organizer model.Organizer) uint {
	new_organizer := uu.OrganizerRepository.CreateOrganizer(organizer)
	return new_organizer.ID
}

func (ou *OrganizerUsecase) GetOrganizerById(id uint) (model.Organizer, error) {
	organizer, err := ou.OrganizerRepository.FindOrganizerById(id)
	if err != nil {
		return model.Organizer{}, err
	}
	return organizer, nil
}
