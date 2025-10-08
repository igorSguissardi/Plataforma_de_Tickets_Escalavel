// Arquivo: integration_test.go
// Caminho: apps/fullstack/backend/tickets/tests/integration_test.go
// Descrição: Contém testes de integração para as funcionalidades do módulo de tickets,
// utilizando um container Docker PostgreSQL efêmero (testcontainers) para simular
// um ambiente de banco de dados real.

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

v

func setupPostgres(t *testing.T) (*gorm.DB, func()) {
	ctx := context.Background()

	// Define o container Postgres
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
		t.Fatalf("falha ao iniciar container postgres: %v", err)
	}

	// Pega host e porta mapeada
	host, _ := postgresC.Host(ctx)
	port, _ := postgresC.MappedPort(ctx, "5432")

	dsn := fmt.Sprintf("host=%s port=%s user=test password=test dbname=testdb sslmode=disable",
		host, port.Port())

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		t.Fatalf("falha ao conectar no postgres: %v", err)
	}

	// Migrar modelo
	if err := db.AutoMigrate(&models.Ticket{}); err != nil {
		t.Fatalf("falha ao migrar modelo: %v", err)
	}

	// Função de cleanup
	cleanup := func() {
		postgresC.Terminate(ctx)
	}

	return db, cleanup
}

func TestReserveTicketIntegration(t *testing.T) {
	db, cleanup := setupPostgres(t)
	defer cleanup()

	// Injetar repository e usecase
	ticketRepo := repository.NewTicketRepository(db)
	ticketUC := usecase.NewTicketUseCase(ticketRepo)

	// Criar 3 ingressos de um mesmo tipo
	ticketsDTO := []dto.TicketCreateDTO{
		{
			Sector:   "A",
			Type:     "VIP",
			Price:    100.0,
			EventID:  "event123",
			Quantity: 3,
		},
	}
	created, err := ticketUC.CreateTickets(ticketsDTO)
	assert.NoError(t, err)
	assert.Equal(t, 3, len(created))

	// Pegar TicketTypeID (todos compartilham o mesmo)
	ticketTypeID := created[0].TicketTypeID
	userID := "user-abc"

	// Reservar um ingresso
	reservedID, err := ticketUC.ReserveTicket(ticketTypeID, userID)
	assert.NoError(t, err)
	assert.NotZero(t, reservedID)

	// Buscar o ticket e verificar se foi reservado
	reservedTicket, err := ticketUC.GetTicketByID(reservedID)
	assert.NoError(t, err)
	assert.Equal(t, "reserved", reservedTicket.Status)
	assert.Equal(t, userID, reservedTicket.UserID)

	// Verificar se ainda sobraram 2 disponíveis
	availableCount, err := ticketUC.GetTicketsByTicketTypeId(ticketTypeID)
	assert.NoError(t, err)
	assert.Equal(t, 2, availableCount)
}
