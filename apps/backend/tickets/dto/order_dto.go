package dto

// Order representa uma solicitação de compra de ingresso feita por um usuário.
// Contém as informações necessárias para associar o usuário a um tipo específico de ingresso.
type Order struct {
	// TicketTypeID é o identificador do tipo de ingresso que o usuário deseja comprar.
	TicketTypeID string `json:"ticket_type_id"`

	// UserID é o identificador do usuário que está realizando a compra.
	UserID string `json:"user_id"`
}
