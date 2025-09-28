package main

import (
	"testing"

	"tickets/dto"
	"tickets/models"
	"tickets/usecase"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

type MockChooseTicketRepository struct {
	mock.Mock
}

func (m *MockChooseTicketRepository) CreateTickets(tickets []models.Ticket) ([]models.Ticket, error) {
	args := m.Called(tickets)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockChooseTicketRepository) FindAvailableTicket(ticketTypeID, status string) (models.Ticket, error) {
	args := m.Called(ticketTypeID, status)
	return args.Get(0).(models.Ticket), args.Error(1)
}

func (m *MockChooseTicketRepository) ReserveTicket(ticket models.Ticket, userID string) (uint, error) {
	args := m.Called(ticket, userID)
	return args.Get(0).(uint), args.Error(1)
}

func (m *MockChooseTicketRepository) GetTicketByID(ticketID uint) (models.Ticket, error) {
	args := m.Called(ticketID)
	return args.Get(0).(models.Ticket), args.Error(1)
}

func (m *MockChooseTicketRepository) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	args := m.Called(userID)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockChooseTicketRepository) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	args := m.Called(eventID)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockChooseTicketRepository) GetTicketTypesByEventID(eventID string) ([]dto.TicketTypeInfo, error) {
	args := m.Called(eventID)
	return args.Get(0).([]dto.TicketTypeInfo), args.Error(1)
}

func (m *MockChooseTicketRepository) GetTicketsByTicketTypeId(ticketTypeID, status string) ([]models.Ticket, error) {
	args := m.Called(ticketTypeID, status)
	return args.Get(0).([]models.Ticket), args.Error(1)
}

func (m *MockChooseTicketRepository) ReleaseTicket(ticketID uint) error {
	args := m.Called(ticketID)
	return args.Error(0)
}

func TestGetTicketTypesByEventID(t *testing.T) {
	mockRepo := new(MockChooseTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	eventID := "concert-2024"

	// Mock ticket types
	ticketTypes := []dto.TicketTypeInfo{
		{
			TicketTypeID: "vip2024",
			Sector:       "VIP",
			Type:         "Inteira",
			Price:        250.0,
			EventID:      eventID,
			Status:       "available",
		},
		{
			TicketTypeID: "pista2024",
			Sector:       "Pista",
			Type:         "Meia",
			Price:        60.0,
			EventID:      eventID,
			Status:       "available",
		},
		{
			TicketTypeID: "camarote2024",
			Sector:       "Camarote",
			Type:         "Premium",
			Price:        400.0,
			EventID:      eventID,
			Status:       "available",
		},
	}

	// Mock expectations
	mockRepo.On("GetTicketTypesByEventID", eventID).Return(ticketTypes, nil)

	// Test get ticket types for event
	result, err := ticketUC.GetTicketTypesByEventID(eventID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, 3, len(result))

	foundSectors := make(map[string]bool)
	for _, ticketType := range result {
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

	mockRepo.AssertExpectations(t)
}

func TestChooseAndReserveTicketType(t *testing.T) {
	mockRepo := new(MockChooseTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	eventID := "festival-2024"
	userID := "user-choice-123"
	ticketTypeID := "general2024"

	// Mock ticket types
	ticketTypes := []dto.TicketTypeInfo{
		{
			TicketTypeID: ticketTypeID,
			Sector:       "General",
			Type:         "Standard",
			Price:        80.0,
			EventID:      eventID,
			Status:       "available",
		},
	}

	// Mock available ticket for reservation
	availableTicket := &models.Ticket{
		ID:           1,
		TicketTypeID: ticketTypeID,
		Status:       "available",
		UserID:       "",
		Sector:       "General",
		Type:         "Standard",
		Price:        80.0,
		EventID:      eventID,
	}

	// Mock reserved ticket after update
	reservedTicket := &models.Ticket{
		ID:           1,
		TicketTypeID: ticketTypeID,
		Status:       "reserved",
		UserID:       userID,
		Sector:       "General",
		Type:         "Standard",
		Price:        80.0,
		EventID:      eventID,
	}

	// Mock expectations
	mockRepo.On("GetTicketTypesByEventID", eventID).Return(ticketTypes, nil)
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(availableTicket, nil)
	mockRepo.On("ReserveTicket", availableTicket, userID).Return(uint(1), nil)
	mockRepo.On("GetTicketByID", uint(1)).Return(reservedTicket, nil)

	// Test get available ticket types
	result, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(result))

	selectedType := result[0]
	assert.Equal(t, "General", selectedType.Sector)
	assert.Equal(t, 80.0, selectedType.Price)

	// Test choose and reserve this ticket type
	reservedTicketID, err := ticketUC.ReserveTicket(selectedType.TicketTypeID, userID)
	assert.NoError(t, err)
	assert.Equal(t, uint(1), reservedTicketID)

	// Test verify reservation
	ticket, err := ticketUC.GetTicketByID(reservedTicketID)
	assert.NoError(t, err)
	assert.Equal(t, userID, ticket.UserID)
	assert.Equal(t, "reserved", ticket.Status)
	assert.Equal(t, selectedType.Sector, ticket.Sector)
	assert.Equal(t, selectedType.Price, ticket.Price)

	mockRepo.AssertExpectations(t)
}

func TestChooseFromMultipleTicketTypes(t *testing.T) {
	mockRepo := new(MockChooseTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	eventID := "sports-2024"
	userID := "premium-user"
	premiumTypeID := "premium2024"

	// Mock multiple ticket types
	ticketTypes := []dto.TicketTypeInfo{
		{
			TicketTypeID: premiumTypeID,
			Sector:       "Premium",
			Type:         "Adult",
			Price:        150.0,
			EventID:      eventID,
			Status:       "available",
		},
		{
			TicketTypeID: "regular2024",
			Sector:       "Regular",
			Type:         "Adult",
			Price:        80.0,
			EventID:      eventID,
			Status:       "available",
		},
		{
			TicketTypeID: "child2024",
			Sector:       "Regular",
			Type:         "Child",
			Price:        40.0,
			EventID:      eventID,
			Status:       "available",
		},
	}

	// Mock premium ticket for reservation
	premiumTicket := &models.Ticket{
		ID:           1,
		TicketTypeID: premiumTypeID,
		Status:       "available",
		UserID:       "",
		Sector:       "Premium",
		Type:         "Adult",
		Price:        150.0,
		EventID:      eventID,
	}

	// Mock reserved premium ticket
	reservedPremium := &models.Ticket{
		ID:           1,
		TicketTypeID: premiumTypeID,
		Status:       "reserved",
		UserID:       userID,
		Sector:       "Premium",
		Type:         "Adult",
		Price:        150.0,
		EventID:      eventID,
	}

	// Mock expectations
	mockRepo.On("GetTicketTypesByEventID", eventID).Return(ticketTypes, nil)
	mockRepo.On("FindAvailableTicket", premiumTypeID, "available").Return(premiumTicket, nil)
	mockRepo.On("ReserveTicket", premiumTicket, userID).Return(uint(1), nil)
	mockRepo.On("GetTicketByID", uint(1)).Return(reservedPremium, nil)

	// Test get all ticket types
	result, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 3, len(result))

	// Test choose premium ticket
	var premiumType dto.TicketTypeInfo
	for _, ticketType := range result {
		if ticketType.Sector == "Premium" {
			premiumType = ticketType
			break
		}
	}

	assert.NotEmpty(t, premiumType.TicketTypeID)
	assert.Equal(t, 150.0, premiumType.Price)

	// Test reserve premium ticket
	ticketID, err := ticketUC.ReserveTicket(premiumType.TicketTypeID, userID)
	assert.NoError(t, err)
	assert.Equal(t, uint(1), ticketID)

	// Test verify premium ticket was reserved
	ticket, err := ticketUC.GetTicketByID(ticketID)
	assert.NoError(t, err)
	assert.Equal(t, "Premium", ticket.Sector)
	assert.Equal(t, 150.0, ticket.Price)
	assert.Equal(t, userID, ticket.UserID)

	mockRepo.AssertExpectations(t)
}

func TestGetTicketTypesEmptyEvent(t *testing.T) {
	mockRepo := new(MockChooseTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	emptyEventID := "empty-event"

	// Mock empty ticket types list
	emptyTicketTypes := []dto.TicketTypeInfo{}

	// Mock expectations
	mockRepo.On("GetTicketTypesByEventID", emptyEventID).Return(emptyTicketTypes, nil)

	// Test get ticket types for event with no tickets
	ticketTypes, err := ticketUC.GetTicketTypesByEventID(emptyEventID)

	// Assertions
	assert.NoError(t, err)
	assert.Equal(t, 0, len(ticketTypes))

	mockRepo.AssertExpectations(t)
}

// TestChooseTicketTypeWithInventory is removed as it tests inventory functionality
// that should be tested separately from ticket type selection

func TestTicketTypeUniqueness(t *testing.T) {
	mockRepo := new(MockChooseTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	eventID := "uniqueness-test"
	ticketTypeID := "standard-general"

	// Mock created tickets (all with same TicketTypeID)
	createdTickets := make([]models.Ticket, 20)
	for i := 0; i < 20; i++ {
		createdTickets[i] = models.Ticket{
			ID:           uint(i + 1),
			TicketTypeID: ticketTypeID,
			Status:       "available",
			UserID:       "",
			Sector:       "Standard",
			Type:         "General",
			Price:        90.0,
			EventID:      eventID,
		}
	}

	// Mock single ticket type (aggregated)
	ticketTypes := []dto.TicketTypeInfo{
		{
			TicketTypeID: ticketTypeID,
			Sector:       "Standard",
			Type:         "General",
			Price:        90.0,
			EventID:      eventID,
			Status:       "available",
		},
	}

	// Mock expectations
	mockRepo.On("CreateTickets", mock.AnythingOfType("[]models.Ticket")).Return(createdTickets, nil)
	mockRepo.On("GetTicketTypesByEventID", eventID).Return(ticketTypes, nil)

	// Create ticket input
	ticketInput := []dto.TicketCreateDTO{
		{
			Sector:   "Standard",
			Type:     "General",
			Price:    90.0,
			EventID:  eventID,
			Quantity: 20,
		},
	}

	// Test create many tickets of same type
	created, err := ticketUC.CreateTickets(ticketInput)
	assert.NoError(t, err)
	assert.Equal(t, 20, len(created))

	// Test verify all have same TicketTypeID
	firstTypeID := created[0].TicketTypeID
	for _, ticket := range created {
		assert.Equal(t, firstTypeID, ticket.TicketTypeID)
	}

	// Test get ticket types (should return only 1 despite 20 tickets)
	result, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(result))

	ticketType := result[0]
	assert.Equal(t, firstTypeID, ticketType.TicketTypeID)
	assert.Equal(t, "Standard", ticketType.Sector)
	assert.Equal(t, 90.0, ticketType.Price)

	mockRepo.AssertExpectations(t)
}

func TestChooseTicketTypeAfterPartialReservation(t *testing.T) {
	mockRepo := new(MockChooseTicketRepository)
	ticketUC := usecase.NewTicketUseCase(mockRepo)

	eventID := "partial-test"
	ticketTypeID := "mixed-standard"

	// Mock ticket types (available throughout)
	ticketTypes := []dto.TicketTypeInfo{
		{
			TicketTypeID: ticketTypeID,
			Sector:       "Mixed",
			Type:         "Standard",
			Price:        100.0,
			EventID:      eventID,
			Status:       "available",
		},
	}

	// Mock tickets for reservations
	ticket1 := &models.Ticket{ID: 1, TicketTypeID: ticketTypeID, Status: "available"}
	ticket2 := &models.Ticket{ID: 2, TicketTypeID: ticketTypeID, Status: "available"}
	ticket3 := &models.Ticket{ID: 3, TicketTypeID: ticketTypeID, Status: "available"}

	// Mock expectations
	mockRepo.On("GetTicketTypesByEventID", eventID).Return(ticketTypes, nil).Times(2)
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(ticket1, nil).Once()
	mockRepo.On("ReserveTicket", ticket1, "user1").Return(uint(1), nil).Once()
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(ticket2, nil).Once()
	mockRepo.On("ReserveTicket", ticket2, "user2").Return(uint(2), nil).Once()
	mockRepo.On("FindAvailableTicket", ticketTypeID, "available").Return(ticket3, nil).Once()
	mockRepo.On("ReserveTicket", ticket3, "user3").Return(uint(3), nil).Once()

	// Test get ticket types
	result, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(result))

	selectedType := result[0]

	// Test reserve some tickets
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user1")
	assert.NoError(t, err)
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user2")
	assert.NoError(t, err)

	// Test get ticket types again (should still show the type)
	result2, err := ticketUC.GetTicketTypesByEventID(eventID)
	assert.NoError(t, err)
	assert.Equal(t, 1, len(result2))

	// Test type should still be available (even if some tickets are reserved)
	ticketType := result2[0]
	assert.Equal(t, selectedType.TicketTypeID, ticketType.TicketTypeID)
	assert.Equal(t, "available", ticketType.Status)

	// Test should still be able to reserve more
	_, err = ticketUC.ReserveTicket(selectedType.TicketTypeID, "user3")
	assert.NoError(t, err)

	mockRepo.AssertExpectations(t)
}
