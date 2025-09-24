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

func setupTestDB(t *testing.T) (*gorm.DB, func()) {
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

func TestBuyTicketSuccess(t *testing.T) {
	db, cleanup := setupTestDB(t)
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
			Quantity: 5,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 5, len(created))

	ticketTypeID := created[0].TicketTypeID
	userID := "user-123"

	// Reserve ticket (buy)
	ticketID, err := ticketUC.ReserveTicket(ticketTypeID, userID)
	assert.NoError(t, err)
	assert.Greater(t, ticketID, uint(0))

	// Verify ticket is reserved
	ticket, err := ticketUC.GetTicketByID(ticketID)
	assert.NoError(t, err)
	assert.Equal(t, "reserved", ticket.Status)
	assert.Equal(t, userID, ticket.UserID)
}

func TestBuyTicketNoAvailable(t *testing.T) {
	db, cleanup := setupTestDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Try to reserve non-existent ticket type
	_, err := ticketUC.ReserveTicket("non-existent", "user-123")
	assert.Error(t, err)
	assert.Equal(t, "no available ticket", err.Error())
}

func TestBuyMultipleTickets(t *testing.T) {
	db, cleanup := setupTestDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Pista",
			Type:     "Meia",
			Price:    75.0,
			EventID:  "event456",
			Quantity: 3,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 3, len(created))

	ticketTypeID := created[0].TicketTypeID

	// Buy all 3 tickets
	users := []string{"user1", "user2", "user3"}
	for _, userID := range users {
		ticketID, err := ticketUC.ReserveTicket(ticketTypeID, userID)
		assert.NoError(t, err)
		assert.Greater(t, ticketID, uint(0))
	}

	// Try to buy 4th ticket - should fail
	_, err = ticketUC.ReserveTicket(ticketTypeID, "user4")
	assert.Error(t, err)
	assert.Equal(t, "no available ticket", err.Error())
}

func TestBuyDifferentTicketTypes(t *testing.T) {
	db, cleanup := setupTestDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create different ticket types
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "VIP",
			Type:     "Inteira",
			Price:    200.0,
			EventID:  "event789",
			Quantity: 2,
		},
		{
			Sector:   "Pista",
			Type:     "Meia",
			Price:    50.0,
			EventID:  "event789",
			Quantity: 3,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 5, len(created))

	// Get different ticket type IDs
	vipTypeID := ""
	pistaTypeID := ""

	for _, ticket := range created {
		if ticket.Sector == "VIP" {
			vipTypeID = ticket.TicketTypeID
		} else if ticket.Sector == "Pista" {
			pistaTypeID = ticket.TicketTypeID
		}
	}

	// Buy VIP ticket
	vipTicketID, err := ticketUC.ReserveTicket(vipTypeID, "vip-user")
	assert.NoError(t, err)

	vipTicket, err := ticketUC.GetTicketByID(vipTicketID)
	assert.NoError(t, err)
	assert.Equal(t, "VIP", vipTicket.Sector)
	assert.Equal(t, 200.0, vipTicket.Price)

	// Buy Pista ticket
	pistaTicketID, err := ticketUC.ReserveTicket(pistaTypeID, "pista-user")
	assert.NoError(t, err)

	pistaTicket, err := ticketUC.GetTicketByID(pistaTicketID)
	assert.NoError(t, err)
	assert.Equal(t, "Pista", pistaTicket.Sector)
	assert.Equal(t, 50.0, pistaTicket.Price)
}

func TestInventoryUpdateAfterBuy(t *testing.T) {
	db, cleanup := setupTestDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Camarote",
			Type:     "Inteira",
			Price:    300.0,
			EventID:  "event999",
			Quantity: 4,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	ticketTypeID := created[0].TicketTypeID

	// Initial count
	availableCount, err := ticketUC.GetTicketsByTicketTypeId(ticketTypeID)
	assert.NoError(t, err)
	assert.Equal(t, 4, availableCount)

	// Buy 2 tickets
	_, err = ticketUC.ReserveTicket(ticketTypeID, "user1")
	assert.NoError(t, err)
	_, err = ticketUC.ReserveTicket(ticketTypeID, "user2")
	assert.NoError(t, err)

	// Check updated count
	availableCount, err = ticketUC.GetTicketsByTicketTypeId(ticketTypeID)
	assert.NoError(t, err)
	assert.Equal(t, 2, availableCount)
}

func TestBuyTicketUserAssignment(t *testing.T) {
	db, cleanup := setupTestDB(t)
	defer cleanup()

	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Create tickets
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "Arquibancada",
			Type:     "Estudante",
			Price:    25.0,
			EventID:  "event111",
			Quantity: 1,
		},
	}

	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	ticketTypeID := created[0].TicketTypeID

	userID := "student-123"

	// Buy ticket
	ticketID, err := ticketUC.ReserveTicket(ticketTypeID, userID)
	assert.NoError(t, err)

	// Verify user assignment
	ticket, err := ticketUC.GetTicketByID(ticketID)
	assert.NoError(t, err)
	assert.Equal(t, userID, ticket.UserID)
	assert.Equal(t, "reserved", ticket.Status)
	assert.Equal(t, "Arquibancada", ticket.Sector)
	assert.Equal(t, "Estudante", ticket.Type)
	assert.Equal(t, 25.0, ticket.Price)
}