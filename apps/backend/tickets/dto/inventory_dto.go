package dto

// InventoryItemDTO representa a contagem de ingressos disponíveis por TicketTypeID.
type InventoryItemDTO struct {
	TicketTypeID   string `json:"ticket_type_id"`
	AvailableCount int    `json:"available_count"`
}
