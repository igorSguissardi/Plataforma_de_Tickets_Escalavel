package dto

// TicketTypeInfo representa as informações detalhadas de um tipo de ingresso.
// Essa estrutura é usada para transportar dados de tipos de ingressos entre
// diferentes camadas da aplicação sem expor diretamente o modelo do banco de dados.
type TicketTypeInfo struct {
	TicketTypeID string  `json:"ticket_type_id"` // ID do tipo de ingresso
	Sector       string  `json:"sector"`         // Setor associado ao ingresso
	Type         string  `json:"type"`           // Tipo do ingresso (ex.: VIP, Pista, etc.)
	Price        float64 `json:"price"`          // Preço do ingresso
	EventID      string  `json:"event_id"`       // ID do evento relacionado
	Status       string  `json:"status"`         // Status atual do ingresso (ex.: disponível, vendido, reservado)
}

// TicketWithTypeDTO representa um ingresso vinculado a um tipo de ingresso.
// Ele une o ID de um ingresso específico às informações detalhadas do tipo de ingresso.
type TicketWithTypeDTO struct {
	TicketID   uint           `json:"ticket_id"`   // ID do ingresso específico
	TicketType TicketTypeInfo `json:"ticket_type"` // Informações do tipo de ingresso associado
}
