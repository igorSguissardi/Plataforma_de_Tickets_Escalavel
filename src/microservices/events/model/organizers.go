package model

type Organizer struct {
	ID            uint
	Name          string `validate:"required"`
	Contact_Email string `validate:"required,email"`
	Contact_Phone string `validate:"required,numeric"`
}
