package model

import "time"

// Event representa a entidade de evento no banco de dados.
// Contém todos os campos que definem um evento.
type Event struct {
	Id          string
	Name        string
	Description string
	Event_Date  time.Time
	Image_URL   string
	Genre       string
	Location    Location
	Organizer   Organizer
	Tickets     []Tickets
	Created_at  time.Time
	Updated_at  time.Time
}
