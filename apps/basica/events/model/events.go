package model

import "time"

// Event representa a entidade de evento no banco de dados.
// Contém todos os campos que definem um evento.
type Event struct {
	ID          uint
	Name        string
	Description string
	Event_Date  time.Time
	Image_URL   string
	Genre       string
	LocationID  uint
	OrganizerID uint
	Location    Location
	Organizer   Organizer
	Created_at  time.Time
	Updated_at  time.Time
}
