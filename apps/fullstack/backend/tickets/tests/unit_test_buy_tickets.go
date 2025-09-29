package main

import (
	"errors"
	"testing"

	"tickets/models"
	"tickets/usecase"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

type MockTicketRepository struct {
	mock.Mock
}

func (m *MockTicketRepository) CreateTickets(tickets []models.Ticket) ([]models.Ticket, error) {
	args := m.Called(tickets)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockTicketRepository) FindAvailableTicket(ticketTypeID, status string) (models.Ticket, error) {
	args := m.Called(ticketTypeID, status)
	return args.Get(0).(models.Ticket), args.Error(1)
}

func (m *MockTicketRepository) ReserveTicket(ticket models.Ticket, userID string) (uint, error) {
	args := m.Called(ticket, userID)
	return args.Get(0).(uint), args.Error(1)
}

func (m *MockTicketRepository) GetTicketByID(ticketID uint) (models.Ticket, error) {
	args := m.Called(ticketID)
	return args.Get(0).(models.Ticket), args.Error(1)
}

func (m *MockTicketRepository) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	args := m.Called(userID)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockTicketRepository) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	args := m.Called(eventID)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockTicketRepository) GetTicketsByTicketTypeId(ticketTypeID, status string) ([]models.Ticket, error) {
	args := m.Called(ticketTypeID, status)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockTicketRepository) ReleaseTicket(ticketID uint) error {
	args := m.Called(ticketID)
	return args.Error(0)
}

func TestBuyTicketSuccess(t *testing.T) {
	mockRepo := new(MockTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	ticketTypeID := "type123"
	userID := "user-123"

	// Mock available ticket
	availableTicket := models.Ticket{
		ID:           1,
		TicketTypeID: ticketTypeID,
		Status:       "available",
		UserID:       "",
		Sector:       "VIP",
		Type:         "Inteira",
		Price:        150.0,
		EventID:      "event123",
	}

	// Mock expectations
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(availableTicket, nil)
	mockRepo.On("ReserveTicket", availableTicket, userID).Return(uint(1), nil)

	// Test reserve ticket
	ticketID, err := ticketUC.ReserveTicket(ticketTypeID, userID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, uint(1), ticketID)
	mockRepo.AssertExpectations(t)
}

func TestBuyTicketNoAvailable(t *testing.T) {
	mockRepo := new(MockTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	ticketTypeID := "non-existent"
	userID := "user-123"

	// Mock no available tickets
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(models.Ticket{}, errors.New("no available ticket"))

	// Test reserve ticket
	_, err := ticketUC.ReserveTicket(ticketTypeID, userID)

	// Assertions
	assert.Error(t, err)
	assert.Equal(t, "no available ticket", err.Error())
	mockRepo.AssertExpectations(t)
}

func TestBuyMultipleTickets(t *testing.T) {
	mockRepo := new(MockTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	ticketTypeID := "pista123"
	users := []string{"user1", "user2", "user3"}

	// Mock successful reservations for first 3 users
	for i, userID := range users {
		ticket := models.Ticket{
			ID:           uint(i + 1),
			TicketTypeID: ticketTypeID,
			Status:       "available",
			UserID:       "",
			Sector:       "Pista",
			Type:         "Meia",
			Price:        75.0,
			EventID:      "event456",
		}
		mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(ticket, nil).Once()
		mockRepo.On("ReserveTicket", ticket, userID).Return(uint(i+1), nil).Once()
	}

	// Mock no tickets available for 4th user
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(models.Ticket{}, errors.New("no available ticket")).Once()

	// Test reserve tickets for first 3 users
	for _, userID := range users {
		ticketID, err := ticketUC.ReserveTicket(ticketTypeID, userID)
		assert.NoError(t, err)
		assert.Greater(t, ticketID, uint(0))
	}

	// Try to buy 4th ticket - should fail
	_, err := ticketUC.ReserveTicket(ticketTypeID, "user4")
	assert.Error(t, err)
	assert.Equal(t, "no available ticket", err.Error())

	mockRepo.AssertExpectations(t)
}

func TestBuyDifferentTicketTypes(t *testing.T) {
	mockRepo := new(MockTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	vipTypeID := "vip789"
	pistaTypeID := "pista789"

	// Mock VIP ticket
	vipTicket := models.Ticket{
		ID:           1,
		TicketTypeID: vipTypeID,
		Status:       "available",
		UserID:       "",
		Sector:       "VIP",
		Type:         "Inteira",
		Price:        200.0,
		EventID:      "event789",
	}

	// Mock Pista ticket
	pistaTicket := models.Ticket{
		ID:           2,
		TicketTypeID: pistaTypeID,
		Status:       "available",
		UserID:       "",
		Sector:       "Pista",
		Type:         "Meia",
		Price:        50.0,
		EventID:      "event789",
	}

	// Mock expectations for VIP ticket
	mockRepo.On("FindAvailableTicket", vipTypeID, "available").Return(vipTicket, nil)
	mockRepo.On("ReserveTicket", vipTicket, "vip-user").Return(uint(1), nil)

	// Mock expectations for Pista ticket
	mockRepo.On("FindAvailableTicket", pistaTypeID, "available").Return(pistaTicket, nil)
	mockRepo.On("ReserveTicket", pistaTicket, "pista-user").Return(uint(2), nil)

	// Test buy VIP ticket
	vipTicketID, err := ticketUC.ReserveTicket(vipTypeID, "vip-user")
	assert.NoError(t, err)
	assert.Equal(t, uint(1), vipTicketID)

	// Test buy Pista ticket
	pistaTicketID, err := ticketUC.ReserveTicket(pistaTypeID, "pista-user")
	assert.NoError(t, err)
	assert.Equal(t, uint(2), pistaTicketID)

	mockRepo.AssertExpectations(t)
}

func TestInventoryUpdateAfterBuy(t *testing.T) {
	mockRepo := new(MockTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	ticketTypeID := "camarote999"

	// Mock initial tickets
	initialTickets := []models.Ticket{
		{ID: 1, TicketTypeID: ticketTypeID, Status: "available"},
		{ID: 2, TicketTypeID: ticketTypeID, Status: "available"},
		{ID: 3, TicketTypeID: ticketTypeID, Status: "available"},
		{ID: 4, TicketTypeID: ticketTypeID, Status: "available"},
	}
	mockRepo.On("GetTicketsByTicketTypeId", ticketTypeID, "available").Return(initialTickets, nil).Once()

	// Mock tickets for reservation
	ticket1 := models.Ticket{ID: 1, TicketTypeID: ticketTypeID, Status: "available"}
	ticket2 := models.Ticket{ID: 2, TicketTypeID: ticketTypeID, Status: "available"}

	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(ticket1, nil).Once()
	mockRepo.On("ReserveTicket", ticket1, "user1").Return(uint(1), nil).Once()
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(ticket2, nil).Once()
	mockRepo.On("ReserveTicket", ticket2, "user2").Return(uint(2), nil).Once()

	// Mock updated tickets after purchases
	updatedTickets := []models.Ticket{
		{ID: 3, TicketTypeID: ticketTypeID, Status: "available"},
		{ID: 4, TicketTypeID: ticketTypeID, Status: "available"},
	}
	mockRepo.On("GetTicketsByTicketTypeId", ticketTypeID, "available").Return(updatedTickets, nil).Once()

	// Test initial count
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

	mockRepo.AssertExpectations(t)
}

func TestBuyTicketUserAssignment(t *testing.T) {
	mockRepo := new(MockTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	ticketTypeID := "student111"
	userID := "student-123"

	// Mock available ticket
	availableTicket := models.Ticket{
		ID:           1,
		TicketTypeID: ticketTypeID,
		Status:       "available",
		UserID:       "",
		Sector:       "Arquibancada",
		Type:         "Estudante",
		Price:        25.0,
		EventID:      "event111",
	}

	// Mock reserved ticket after update
	reservedTicket := models.Ticket{
		ID:           1,
		TicketTypeID: ticketTypeID,
		Status:       "reserved",
		UserID:       userID,
		Sector:       "Arquibancada",
		Type:         "Estudante",
		Price:        25.0,
		EventID:      "event111",
	}

	// Mock expectations
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(availableTicket, nil)
	mockRepo.On("ReserveTicket", availableTicket, userID).Return(uint(1), nil)
	mockRepo.On("GetTicketByID", uint(1)).Return(reservedTicket, nil)

	// Test buy ticket
	ticketID, err := ticketUC.ReserveTicket(ticketTypeID, userID)
	assert.NoError(t, err)
	assert.Equal(t, uint(1), ticketID)

	// Verify user assignment
	ticket, err := ticketUC.GetTicketByID(ticketID)
	assert.NoError(t, err)
	assert.Equal(t, userID, ticket.UserID)
	assert.Equal(t, "reserved", ticket.Status)
	assert.Equal(t, "Arquibancada", ticket.Sector)
	assert.Equal(t, "Estudante", ticket.Type)
	assert.Equal(t, 25.0, ticket.Price)

	mockRepo.AssertExpectations(t)
}
