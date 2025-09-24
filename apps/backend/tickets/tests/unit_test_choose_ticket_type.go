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

func setupChooseTicketDB(t *testing.T) (*gorm.DB, func()) {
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

func TestGetTicketTypesByEventID(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "concert-2024"

	// Create different ticket types for the same event
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "VIP",
			Type:     "Inteira",
			Price:    250.0,
			EventID:  eventID,
			Quantity: 5,
		},
		{
			Sector:   "Pista",
			Type:     "Meia",
			Price:    60.0,
			EventID:  eventID,
			Quantity: 100,
		},
		{
			Sector:   "Camarote",
			Type:     "Premium",
			Price:    400.0,
			EventID:  eventID,
			Quantity: 10,
		},
	}

	_, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)

	// Get ticket types for event
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 3, len(ticketTypes))

	// Verify each ticket type
	foundSectors := make(map[string]bool)
	for _, ticketType := range ticketTypes {
		assert.Equal(t, eventID, ticketType.EventID)
		assert.Equal(t, "available", ticketType.Status)
		assert.NotEmpty(t, ticketType.TicketTypeID)

		foundSectors[ticketType.Sector] = true

		switch ticketType.Sector {
		case "VIP":
			assert.Equal(t, "Inteira", ticketType.Type)
			assert.Equal(t, 250.0, ticketType.Price)
		case "Pista":
			assert.Equal(t, "Meia", ticketType.Type)
			assert.Equal(t, 60.0, ticketType.Price)
		case "Camarote":
			assert.Equal(t, "Premium", ticketType.Type)
			assert.Equal(t, 400.0, ticketType.Price)
		}
	}

	assert.True(t, foundSectors["VIP"])
	assert.True(t, foundSectors["Pista"])
	assert.True(t, foundSectors["Camarote"])
}

func TestChooseAndReserveTicketType(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "festival-2024"

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "General",
			Type:     "Standard",
			Price:    80.0,
			EventID:  eventID,
			Quantity: 3,
		},
	}

	_, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)

	// Get available ticket types
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(ticketTypes))

	selectedType := ticketTypes[0]
	assert.Equal(t, "General", selectedType.Sector)
	assert.Equal(t, 80.0, selectedType.Price)

	// Choose and reserve this ticket type
	userID := "user-choice-123"
	reservedTicketID, err := ticketUC.ReserveTicket(selectedType.TicketTypeID, userID)
	assert.NoError(t, err)
	assert.Greater(t, reservedTicketID, uint(0))

	// Verify reservation
	reservedTicket, err := ticketUC.GetTicketByID(reservedTicketID)
	assert.NoError(t, err)
	assert.Equal(t, userID, reservedTicket.UserID)
	assert.Equal(t, "reserved", reservedTicket.Status)
	assert.Equal(t, selectedType.Sector, reservedTicket.Sector)
	assert.Equal(t, selectedType.Price, reservedTicket.Price)
}

func TestChooseFromMultipleTicketTypes(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "sports-2024"

	// Create multiple ticket types
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Premium",
			Type:     "Adult",
			Price:    150.0,
			EventID:  eventID,
			Quantity: 2,
		},
		{
			Sector:   "Regular",
			Type:     "Adult",
			Price:    80.0,
			EventID:  eventID,
			Quantity: 5,
		},
		{
			Sector:   "Regular",
			Type:     "Child",
			Price:    40.0,
			EventID:  eventID,
			Quantity: 3,
		},
	}

	_, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)

	// Get all ticket types
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 3, len(ticketTypes))

	// Choose premium ticket
	var premiumType dto.TicketTypeInfo
	for _, ticketType := range ticketTypes {
		if ticketType.Sector == "Premium" {
			premiumType = ticketType
			break
		}
	}

	assert.NotEmpty(t, premiumType.TicketTypeID)
	assert.Equal(t, 150.0, premiumType.Price)

	// Reserve premium ticket
	userID := "premium-user"
	ticketID, err := ticketUC.ReserveTicket(premiumType.TicketTypeID, userID)
	assert.NoError(t, err)

	// Verify premium ticket was reserved
	ticket, err := ticketUC.GetTicketByID(ticketID)
	assert.NoError(t, err)
	assert.Equal(t, "Premium", ticket.Sector)
	assert.Equal(t, 150.0, ticket.Price)
	assert.Equal(t, userID, ticket.UserID)
}

func TestGetTicketTypesEmptyEvent(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Get ticket types for event with no tickets
	ticketTypes, err := ticketUC.GetTicketTypesByEventID("empty-event")
	assert.NoError(t, err)
	assert.Equal(t, 0, len(ticketTypes))
}

func TestChooseTicketTypeWithInventory(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "inventory-test"

	// Create limited tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Limited",
			Type:     "Special",
			Price:    120.0,
			EventID:  eventID,
			Quantity: 2,
		},
	}

	_, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)

	// Get ticket types
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(ticketTypes))

	selectedType := ticketTypes[0]

	// Check initial inventory
	inventory, err := ticketUC.GetInventoryByEvent(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(inventory))
	assert.Equal(t, 2, inventory[0].AvailableCount)

	// Reserve first ticket
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user1")
	assert.NoError(t, err)

	// Check updated inventory
	inventory, err = ticketUC.GetInventoryByEvent(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, inventory[0].AvailableCount)

	// Reserve second ticket
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user2")
	assert.NoError(t, err)

	// Check inventory is empty
	inventory, err = ticketUC.GetInventoryByEvent(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 0, len(inventory)) // No available tickets

	// Try to reserve third ticket (should fail)
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user3")
	assert.Error(t, err)
	assert.Equal(t, "no available ticket", err.Error())
}

func TestTicketTypeUniqueness(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "uniqueness-test"

	// Create many tickets of same type
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Standard",
			Type:     "General",
			Price:    90.0,
			EventID:  eventID,
			Quantity: 20,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 20, len(created))

	// Verify all have same TicketTypeID
	firstTypeID := created[0].TicketTypeID
	for _, ticket := range created {
		assert.Equal(t, firstTypeID, ticket.TicketTypeID)
	}

	// Get ticket types (should return only 1 despite 20 tickets)
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(ticketTypes))

	ticketType := ticketTypes[0]
	assert.Equal(t, firstTypeID, ticketType.TicketTypeID)
	assert.Equal(t, "Standard", ticketType.Sector)
	assert.Equal(t, 90.0, ticketType.Price)
}

func TestChooseTicketTypeAfterPartialReservation(t *testing.T) {
	db, cleanup := setupChooseTicketDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	eventID := "partial-test"

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Mixed",
			Type:     "Standard",
			Price:    100.0,
			EventID:  eventID,
			Quantity: 5,
		},
	}

	_, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)

	// Get ticket types
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(ticketTypes))

	selectedType := ticketTypes[0]

	// Reserve some tickets
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user1")
	assert.NoError(t, err)
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user2")
	assert.NoError(t, err)

	// Get ticket types again (should still show the type)
	ticketTypes, err = ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(ticketTypes))

	// Type should still be available (even if some tickets are reserved)
	ticketType := ticketTypes[0]
	assert.Equal(t, selectedType.TicketTypeID, ticketType.TicketTypeID)
	assert.Equal(t, "available", ticketType.Status) // Shows the status of available tickets

	// Should still be able to reserve more
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user3")
	assert.NoError(t, err)
}