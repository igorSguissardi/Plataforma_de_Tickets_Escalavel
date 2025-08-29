package models

type Ticket struct {
	ID           uint    `gorm:"primaryKey" json:"id"`
	TicketTypeID string  `json:"ticket_type_id"`
	Sector       string  `json:"sector"`
	Type         string  `json:"type"`
	Price        float64 `json:"price"`
	EventID      string  `json:"event_id"`
	UserID       string  `json:"user_id"`
	Status       string  `json:"status"`
}
