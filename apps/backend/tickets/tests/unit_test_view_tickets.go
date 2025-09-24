package main

import (
	"context"
	"fmt"
	"testing"

	"tickets/dto"
	"tickets/models"
	"tickets/repository"
	"tickets/usecase"

	"github.com/stretchr/testify/assert"
	"github.com/testcontainers/testcontainers-go"
	"github.com/testcontainers/testcontainers-go/wait"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func setupViewTicketsDB(t *testing.T) (*gorm.DB, func()) {
	ctx := context.Background()

	req := testcontainers.ContainerRequest{
		Image:        "postgres:15",
		ExposedPorts: []string{"5432/tcp"},
		Env: map[string]string{
			"POSTGRES_USER":     "test",
			"POSTGRES_PASSWORD": "test",
			"POSTGRES_DB":       "testdb",
		},
		WaitingFor: wait.ForListeningPort("5432/tcp"),
	}

	postgresC, err := testcontainers.GenericContainer(ctx, testcontainers.GenericContainerRequest{
		ContainerRequest: req,
		Started:          true,
	})
	if err != nil {
		t.Fatalf("failed to start postgres container: %v", err)
	}

	host, _ := postgresC.Host(ctx)
	port, _ := postgresC.MappedPort(ctx, "5432")

	dsn := fmt.Sprintf("host=%s port=%s user=test password=test dbname=testdb sslmode=disable",
		host, port.Port())

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		t.Fatalf("failed to connect to postgres: %v", err)
	}

	if err := db.AutoMigrate(&models.Ticket{}); err != nil {
		t.Fatalf("failed to migrate model: %v", err)
	}

	cleanup := func() {
		postgresC.Terminate(ctx)
	}

	return db, cleanup
}

func TestViewTicketsByUserID(t *testing.T) {
	db, cleanup := setupViewTicketsDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "VIP",
			Type:     "Inteira",
			Price:    150.0,
			EventID:  "event123",
			Quantity: 3,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	ticketTypeID := created[0].TicketTypeID

	userID := "user-view-123"

	// Reserve 2 tickets for user
	ticketID1, err := ticketUC.ReserveTicket(ticketTypeID, userID)
	assert.NoError(t, err)
	ticketID2, err := ticketUC.ReserveTicket(ticketTypeID, userID)
	assert.NoError(t, err)

	// View user tickets
	userTickets, err := ticketUC.GetTicketsByUserID(userID)
	assert.NoError(t, err)
	assert.Equal(t, 2, len(userTickets))

	// Verify ticket details
	for _, ticket := range userTickets {
		assert.Equal(t, userID, ticket.UserID)
		assert.Equal(t, "reserved", ticket.Status)
		assert.Equal(t, "VIP", ticket.Sector)
		assert.True(t, ticket.ID == ticketID1 || ticket.ID == ticketID2)
	}
}

func TestViewTicketsByEventID(t *testing.T) {
	db, cleanup := setupViewTicketsDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "event456"

	// Create different types of tickets for same event
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "VIP",
			Type:     "Inteira",
			Price:    200.0,
			EventID:  eventID,
			Quantity: 2,
		},
		{
			Sector:   "Pista",
			Type:     "Meia",
			Price:    50.0,
			EventID:  eventID,
			Quantity: 5,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 7, len(created)) // 2 VIP + 5 Pista

	// View tickets by event
	eventTickets, err := ticketUC.GetTicketsByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 7, len(eventTickets))

	// Verify all tickets belong to event
	vipCount := 0
	pistaCount := 0
	for _, ticket := range eventTickets {
		assert.Equal(t, eventID, ticket.EventID)
		assert.Equal(t, "available", ticket.Status)
		if ticket.Sector == "VIP" {
			vipCount++
			assert.Equal(t, 200.0, ticket.Price)
		} else if ticket.Sector == "Pista" {
			pistaCount++
			assert.Equal(t, 50.0, ticket.Price)
		}
	}

	assert.Equal(t, 2, vipCount)
	assert.Equal(t, 5, pistaCount)
}

func TestViewTicketByID(t *testing.T) {
	db, cleanup := setupViewTicketsDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create ticket
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Camarote",
			Type:     "Premium",
			Price:    300.0,
			EventID:  "event789",
			Quantity: 1,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(created))

	ticketID := created[0].ID

	// View specific ticket
	ticket, err := ticketUC.GetTicketByID(ticketID)
	assert.NoError(t, err)
	assert.Equal(t, ticketID, ticket.ID)
	assert.Equal(t, "Camarote", ticket.Sector)
	assert.Equal(t, "Premium", ticket.Type)
	assert.Equal(t, 300.0, ticket.Price)
	assert.Equal(t, "event789", ticket.EventID)
	assert.Equal(t, "available", ticket.Status)
}

func TestViewTicketTypesByEventID(t *testing.T) {
	db, cleanup := setupViewTicketsDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "event999"

	// Create multiple tickets of same type
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "VIP",
			Type:     "Inteira",
			Price:    180.0,
			EventID:  eventID,
			Quantity: 3,
		},
		{
			Sector:   "Pista",
			Type:     "Meia",
			Price:    60.0,
			EventID:  eventID,
			Quantity: 10,
		},
	}

	_, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)

	// View ticket types (should aggregate)
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 2, len(ticketTypes)) // 2 different types

	// Verify ticket types
	vipFound := false
	pistaFound := false

	for _, ticketType := range ticketTypes {
		assert.Equal(t, eventID, ticketType.EventID)
		assert.Equal(t, "available", ticketType.Status)

		if ticketType.Sector == "VIP" {
			vipFound = true
			assert.Equal(t, "Inteira", ticketType.Type)
			assert.Equal(t, 180.0, ticketType.Price)
		} else if ticketType.Sector == "Pista" {
			pistaFound = true
			assert.Equal(t, "Meia", ticketType.Type)
			assert.Equal(t, 60.0, ticketType.Price)
		}
	}

	assert.True(t, vipFound)
	assert.True(t, pistaFound)
}

func TestViewEmptyUserTickets(t *testing.T) {
	db, cleanup := setupViewTicketsDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// View tickets for user with no tickets
	userTickets, err := ticketUC.GetTicketsByUserID("non-existent-user")
	assert.NoError(t, err)
	assert.Equal(t, 0, len(userTickets))
}

func TestViewTicketsAfterReservation(t *testing.T) {
	db, cleanup := setupViewTicketsDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Geral",
			Type:     "Inteira",
			Price:    80.0,
			EventID:  "event111",
			Quantity: 4,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	ticketTypeID := created[0].TicketTypeID

	// Reserve tickets for different users
	user1 := "user1"
	user2 := "user2"

	ticketID1, err := ticketUC.ReserveTicket(ticketTypeID, user1)
	assert.NoError(t, err)
	ticketID2, err := ticketUC.ReserveTicket(ticketTypeID, user2)
	assert.NoError(t, err)

	// View tickets for user1
	user1Tickets, err := ticketUC.GetTicketsByUserID(user1)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(user1Tickets))
	assert.Equal(t, ticketID1, user1Tickets[0].ID)
	assert.Equal(t, user1, user1Tickets[0].UserID)

	// View tickets for user2
	user2Tickets, err := ticketUC.GetTicketsByUserID(user2)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(user2Tickets))
	assert.Equal(t, ticketID2, user2Tickets[0].ID)
	assert.Equal(t, user2, user2Tickets[0].UserID)

	// View all event tickets (should include both reserved and available)
	eventTickets, err := ticketUC.GetTicketsByEventID("event111")
	assert.NoError(t, err)
	assert.Equal(t, 4, len(eventTickets))

	reservedCount := 0
	availableCount := 0
	for _, ticket := range eventTickets {
		if ticket.Status == "reserved" {
			reservedCount++
		} else if ticket.Status == "available" {
			availableCount++
		}
	}

	assert.Equal(t, 2, reservedCount)
	assert.Equal(t, 2, availableCount)
}