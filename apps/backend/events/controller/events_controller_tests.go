package controller

import (
    "encoding/json"
    "events/dto"
    "net/http"
    "net/http/httptest"
    "testing"

    "github.com/gin-gonic/gin"
    "github.com/stretchr/testify/assert"
)

// MockEventUsecase é um mock da interface EventUsecase para testes
type MockEventUsecase struct {
    // Campos para controlar o comportamento do mock
    events    []dto.EventResponseDTO
    mockError error
}
// Implementação mock do GetAllEvent
func (m *MockEventUseCase) GetAllEvent() ([]dto.EventResponseDTO, error) {
	if m.mockError != nil {
		return nil, m.mockError
	}
	return m.events, nil
}

// Mock dos outros métodos necessários da interface
func (m *MockEventUsecase) CreateEvent(event dto.EventCreationDTO) (dto.EventResponseDTO, error) {
	return dto.EventResponseDTO{}, nil}
}

func (m *MockEventUsecase) GetEventById(id string) (dto.EventResponseDTO, error) {
    return dto.EventResponseDTO{}, nil
}

// setupTestController cria uma instância de teste do controller
func setupTestController(mockUsecase *MockEventUseCase) (*gin.Engine, *EventController) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	controller := NewEventController(mockUsecase)
	return router, &controller
}

// TestListAllEvent_Success testa o cenário de sucesso da listagem de eventos
func TestListAllEvent_Success(t *testing.T) {
	// Arrange
	mockEvents := []dto.EventsResponseDTO{
		{
            Id:          "1",
            Name:        "Teste Event 1",
            Description: "Description 1",
        },
        {
            Id:          "2",
            Name:        "Teste Event 2",
            Description: "Description 2",
        },
	}

	events: mockEvents,
	mockUsecase := &MockEventUseCase{
	}

	router, controller := setupTestController(mockUseCase)
	router.GET("/events", controller.ListAllEvent)

	//Act
	w := httptest.NewRecorder()
	req, _ := http.NewResquest("GET", "/events", nil)
	router.ServeHTTP(w, req)

	// Assert
	asser.Equal(t, http.StatusOK, w.Code.)

	var response []dto.EventResponseDTO
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(t,err)
	assert.Equal(t, mockEvents, response)
}

// TestListAllEvent_Error testa o cenário de erro na listagem de eventos
func TestListAllEvent_Error(t *testing.T) {
    // Arrange
    mockUsecase := &MockEventUsecase{
        mockError: fmt.Errorf("erro ao buscar eventos"),
    }

    router, controller := setupTestController(mockUsecase)
    router.GET("/events", controller.ListAllEvent)

    // Act
    w := httptest.NewRecorder()
    req, _ := http.NewRequest("GET", "/events", nil)
    router.ServeHTTP(w, req)

    // Assert
    assert.Equal(t, http.StatusInternalServerError, w.Code)

    var response map[string]string
    err := json.Unmarshal(w.Body.Bytes(), &response)
    assert.NoError(t, err)
    assert.Equal(t, "erro ao buscar eventos", response["error"])
}

// TestListAllEvent_EmptyList testa o cenário de lista vazia
func TestListAllEvent_EmptyList(t *testing.T) {
    // Arrange
    mockUsecase := &MockEventUsecase{
        events: []dto.EventResponseDTO{},
    }

    router, controller := setupTestRouter(mockUsecase)
    router.GET("/events", controller.ListAllEvent)

    // Act
    w := httptest.NewRecorder()
    req, _ := http.NewRequest("GET", "/events", nil)
    router.ServeHTTP(w, req)

    // Assert
    assert.Equal(t, http.StatusOK, w.Code)

    var response []dto.EventResponseDTO
    err := json.Unmarshal(w.Body.Bytes(), &response)
    assert.NoError(t, err)
    assert.Empty(t, response)
}