package models

import "time"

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
