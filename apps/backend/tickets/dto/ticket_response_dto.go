package dto

type TicketTypeInfo struct {
	TicketTypeID string  `json:"ticket_type_id"`
	Sector       string  `json:"sector"`
	Type         string  `json:"type"`
	Price        float64 `json:"price"`
	EventID      string  `json:"event_id"`
	Status       string  `json:"status"`
}

type TicketWithTypeDTO struct {
	TicketID   uint           `json:"ticket_id"`
	TicketType TicketTypeInfo `json:"ticket_type"`
}
