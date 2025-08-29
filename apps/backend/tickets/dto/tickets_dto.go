package dto

// TicketCreateDTO representa os dados necessários para criar um ou mais ingressos.
// Esse DTO (Data Transfer Object) é usado para validar e transferir as informações
// recebidas na requisição HTTP para a aplicação.
type TicketCreateDTO struct {
	// Sector define o setor onde o ingresso será válido (ex.: "Pista", "Camarote").
	// Esse campo é obrigatório.
	Sector string `json:"sector" binding:"required"`

	// Type representa o tipo do ingresso (ex.: "Meia-entrada", "Inteira").
	// Esse campo é obrigatório.
	Type string `json:"type" binding:"required"`

	// Price armazena o valor do ingresso.
	// Esse campo é obrigatório.
	Price float64 `json:"price" binding:"required"`

	// EventID identifica o evento ao qual o ingresso pertence.
	// Esse campo é obrigatório.
	EventID string `json:"event_id" binding:"required"`

	// Quantity define a quantidade de ingressos que devem ser criados.
	// Esse campo é obrigatório.
	Quantity int `json:"quantity" binding:"required"`
}
