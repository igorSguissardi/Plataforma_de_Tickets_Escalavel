package model

// Location representa a entidade de localização no banco de dados.
// Contém os detalhes do endereço de um local de evento.
type Location struct {
	ID              uint
	Name            string `validate:"required"`
	Address_street  string `validate:"required"`
	Address_city    string `validate:"required"`
	Address_state   string `validate:"required,alphaunicode"`
	Address_zipcode string `validate:"required,numeric"`
	Phone           string `validate:"required,numeric"`
}
