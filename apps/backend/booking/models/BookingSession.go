package models

// Package models define as estruturas de dados e tipos do domínio de reservas.
// Este pacote contém os modelos que representam sessões de compra, status
// e informações de ingressos associados a uma reserva.
//
// Os modelos são usados para:
// - Representar o estado de uma sessão de reserva
// - Gerenciar o ciclo de vida das reservas (ativa, expirada, completa)
// - Armazenar informações temporárias de ingressos no carrinho

import "time"

// BookingSessionStatus representa o estado atual de uma sessão de reserva.
// Este tipo enumera os possíveis status que uma sessão pode ter durante seu ciclo de vida.
type BookingSessionStatus string

const (
	BookingSessionStatusActive    BookingSessionStatus = "active"
	BookingSessionStatusExpired   BookingSessionStatus = "expired"
	BookingSessionStatusCompleted BookingSessionStatus = "completed"
)

type BookingSession struct {
	Id         string
	User_Id    string
	Event_Id   string
	Expires_At time.Time
	Tickets    []TicketsInfo
	Created_At time.Time
}

type TicketsInfo struct {
	Ticket_Type_Id string
	Ticket_Id      string
}
