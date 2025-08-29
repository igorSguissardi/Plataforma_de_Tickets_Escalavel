package models

// Ticket representa um ingresso de evento no sistema.
type Ticket struct {
	ID           uint    `gorm:"primaryKey" json:"id"`        // Identificador único do ingresso (chave primária no banco).
	TicketTypeID string  `json:"ticket_type_id"`              // ID do tipo de ingresso (ex: VIP, pista, meia-entrada).
	Sector       string  `json:"sector"`                      // Setor do ingresso (ex: arquibancada, camarote).
	Type         string  `json:"type"`                        // Tipo do ingresso (ex: físico, digital).
	Price        float64 `json:"price"`                       // Preço do ingresso.
	EventID      string  `json:"event_id"`                    // ID do evento ao qual o ingresso está vinculado.
	UserID       string  `json:"user_id"`                     // ID do usuário que comprou ou reservou o ingresso.
	Status       string  `json:"status"`                      // Status do ingresso (ex: disponível, vendido, reservado).
}
