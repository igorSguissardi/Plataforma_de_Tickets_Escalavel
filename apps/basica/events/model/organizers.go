package model

// Organizer representa a entidade de organizador no banco de dados.
// Contém as informações de contato de um organizador de evento.
type Organizer struct {
	ID            uint
	Name          string `validate:"required"`
	Contact_Email string `validate:"required,email"`
	Contact_Phone string `validate:"required,numeric"`
}
