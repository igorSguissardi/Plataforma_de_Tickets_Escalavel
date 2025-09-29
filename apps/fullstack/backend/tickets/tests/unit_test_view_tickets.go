package main

import (
	"testing"

	"tickets/models"
	"tickets/usecase"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

type MockViewTicketRepository struct {
	mock.Mock
}

func (m *MockViewTicketRepository) CreateTickets(tickets []models.Ticket) ([]models.Ticket, error) {
	args := m.Called(tickets)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockViewTicketRepository) FindAvailableTicket(ticketTypeID, status string) (models.Ticket, error) {
	args := m.Called(ticketTypeID, status)
	return args.Get(0).(models.Ticket), args.Error(1)
}

func (m *MockViewTicketRepository) ReserveTicket(ticket models.Ticket, userID string) (uint, error) {
	args := m.Called(ticket, userID)
	return args.Get(0).(uint), args.Error(1)
}

func (m *MockViewTicketRepository) GetTicketByID(ticketID uint) (models.Ticket, error) {
	args := m.Called(ticketID)
	return args.Get(0).(models.Ticket), args.Error(1)
}

func (m *MockViewTicketRepository) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	args := m.Called(userID)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockViewTicketRepository) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	args := m.Called(eventID)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockViewTicketRepository) GetTicketsByTicketTypeId(ticketTypeID, status string) ([]models.Ticket, error) {
	args := m.Called(ticketTypeID, status)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockViewTicketRepository) ReleaseTicket(ticketID uint) error {
	args := m.Called(ticketID)
	return args.Error(0)
}

func TestViewTicketsByUserID(t *testing.T) {
	mockRepo := new(MockViewTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	userID := "user-view-123"

	// Mock user tickets
	userTickets := []models.Ticket{
		{
			ID:           1,
			TicketTypeID: "type123",
			Status:       "reserved",
			UserID:       userID,
			Sector:       "VIP",
			Type:         "Inteira",
			Price:        150.0,
			EventID:      "event123",
		},
		{
			ID:           2,
			TicketTypeID: "type123",
			Status:       "reserved",
			UserID:       userID,
			Sector:       "VIP",
			Type:         "Inteira",
			Price:        150.0,
			EventID:      "event123",
		},
	}

	// Mock expectations
	mockRepo.On("GetTicketsByUserID", userID).Return(userTickets, nil)

	// Test view user tickets
	tickets, err := ticketUC.GetTicketsByUserID(userID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, 2, len(tickets))

	for _, ticket := range tickets {
		assert.Equal(t, userID, ticket.UserID)
		assert.Equal(t, "reserved", ticket.Status)
		assert.Equal(t, "VIP", ticket.Sector)
	}

	mockRepo.AssertExpectations(t)
}

func TestViewTicketsByEventID(t *testing.T) {
	mockRepo := new(MockViewTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	eventID := "event456"

	// Mock event tickets
	eventTickets := []models.Ticket{
		{
			ID:           1,
			TicketTypeID: "vip456",
			Status:       "available",
			UserID:       "",
			Sector:       "VIP",
			Type:         "Inteira",
			Price:        200.0,
			EventID:      eventID,
		},
		{
			ID:           2,
			TicketTypeID: "vip456",
			Status:       "available",
			UserID:       "",
			Sector:       "VIP",
			Type:         "Inteira",
			Price:        200.0,
			EventID:      eventID,
		},
		{
			ID:           3,
			TicketTypeID: "pista456",
			Status:       "available",
			UserID:       "",
			Sector:       "Pista",
			Type:         "Meia",
			Price:        50.0,
			EventID:      eventID,
		},
	}

	// Mock expectations
	mockRepo.On("GetTicketsByEventID", eventID).Return(eventTickets, nil)

	// Test view tickets by event
	tickets, err := ticketUC.GetTicketsByEventID(eventID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, 3, len(tickets))

	vipCount := 0
	pistaCount := 0
	for _, ticket := range tickets {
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
	assert.Equal(t, 1, pistaCount)

	mockRepo.AssertExpectations(t)
}

func TestViewTicketByID(t *testing.T) {
	mockRepo := new(MockViewTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	ticketID := uint(1)

	// Mock ticket
	ticket := &models.Ticket{
		ID:           ticketID,
		TicketTypeID: "camarote789",
		Status:       "available",
		UserID:       "",
		Sector:       "Camarote",
		Type:         "Premium",
		Price:        300.0,
		EventID:      "event789",
	}

	// Mock expectations
	mockRepo.On("GetTicketByID", ticketID).Return(ticket, nil)

	// Test view specific ticket
	result, err := ticketUC.GetTicketByID(ticketID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, ticketID, result.ID)
	assert.Equal(t, "Camarote", result.Sector)
	assert.Equal(t, "Premium", result.Type)
	assert.Equal(t, 300.0, result.Price)
	assert.Equal(t, "event789", result.EventID)
	assert.Equal(t, "available", result.Status)

	mockRepo.AssertExpectations(t)
}

// TestViewTicketTypesByEventID is removed as it tests functionality
// that should be in a separate ticket types test file

func TestViewEmptyUserTickets(t *testing.T) {
	mockRepo := new(MockViewTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	userID := "non-existent-user"

	// Mock empty tickets list
	emptyTickets := []models.Ticket{}

	// Mock expectations
	mockRepo.On("GetTicketsByUserID", userID).Return(emptyTickets, nil)

	// Test view tickets for user with no tickets
	userTickets, err := ticketUC.GetTicketsByUserID(userID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, 0, len(userTickets))

	mockRepo.AssertExpectations(t)
}

func TestViewTicketsAfterReservation(t *testing.T) {
	mockRepo := new(MockViewTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	user1 := "user1"
	user2 := "user2"
	eventID := "event111"

	// Mock user1 tickets
	user1Tickets := []models.Ticket{
		{
			ID:           1,
			TicketTypeID: "geral111",
			Status:       "reserved",
			UserID:       user1,
			Sector:       "Geral",
			Type:         "Inteira",
			Price:        80.0,
			EventID:      eventID,
		},
	}

	// Mock user2 tickets
	user2Tickets := []models.Ticket{
		{
			ID:           2,
			TicketTypeID: "geral111",
			Status:       "reserved",
			UserID:       user2,
			Sector:       "Geral",
			Type:         "Inteira",
			Price:        80.0,
			EventID:      eventID,
		},
	}

	// Mock all event tickets (2 reserved + 2 available)
	eventTickets := []models.Ticket{
		{ID: 1, Status: "reserved", UserID: user1, Sector: "Geral", EventID: eventID},
		{ID: 2, Status: "reserved", UserID: user2, Sector: "Geral", EventID: eventID},
		{ID: 3, Status: "available", UserID: "", Sector: "Geral", EventID: eventID},
		{ID: 4, Status: "available", UserID: "", Sector: "Geral", EventID: eventID},
	}

	// Mock expectations
	mockRepo.On("GetTicketsByUserID", user1).Return(user1Tickets, nil)
	mockRepo.On("GetTicketsByUserID", user2).Return(user2Tickets, nil)
	mockRepo.On("GetTicketsByEventID", eventID).Return(eventTickets, nil)

	// Test view tickets for user1
	result1, err := ticketUC.GetTicketsByUserID(user1)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(result1))
	assert.Equal(t, uint(1), result1[0].ID)
	assert.Equal(t, user1, result1[0].UserID)

	// Test view tickets for user2
	result2, err := ticketUC.GetTicketsByUserID(user2)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(result2))
	assert.Equal(t, uint(2), result2[0].ID)
	assert.Equal(t, user2, result2[0].UserID)

	// Test view all event tickets
	allTickets, err := ticketUC.GetTicketsByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 4, len(allTickets))

	reservedCount := 0
	availableCount := 0
	for _, ticket := range allTickets {
		if ticket.Status == "reserved" {
			reservedCount++
		} else if ticket.Status == "available" {
			availableCount++
		}
	}

	assert.Equal(t, 2, reservedCount)
	assert.Equal(t, 2, availableCount)

	mockRepo.AssertExpectations(t)
}
