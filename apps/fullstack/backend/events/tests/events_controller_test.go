	// events/controller/controller_test.go

	package tests

	import (
		"encoding/json"
		"events/dto"
		"events/usecase"
		"fmt"
		"io"
		"net/http"
		"net/http/httptest"
		"testing"
		"events/controller"

		"github.com/gin-gonic/gin"
		"github.com/stretchr/testify/assert"
	)

	// Garante que o MockEventUseCase satisfaz a interface IEventUsecase
	var _ usecase.IEventUsecase = (*MockEventUseCase)(nil)

	type MockEventUseCase struct {
		events []dto.EventResponseDTO
		err    error
	}

	func (m *MockEventUseCase) GetAllEvent() ([]dto.EventResponseDTO, error) {
		return m.events, m.err
	}

	func (m *MockEventUseCase) GetEventById(id string) (dto.EventResponseDTO, error) {
		for _, event := range m.events {
			if event.Id == id {
				return event, nil
			}
		}
		return dto.EventResponseDTO{}, m.err
	}

	func (m *MockEventUseCase) CreateEvent(event dto.EventCreationDTO) (dto.EventResponseDTO, error) {
		if m.err != nil {
			return dto.EventResponseDTO{}, m.err
		}
		newEvent := dto.EventResponseDTO{Id: "test-id", Name: event.Name} // Simplificado
		return newEvent, nil
	}

	// Adicionando método que faltava para satisfazer a interface
	func (m *MockEventUseCase) UpdateEvent(id string, event dto.EventCreationDTO) (dto.EventResponseDTO, error) {
		return m.CreateEvent(event)
	}

	func (m *MockEventUseCase) DeleteEvent(id string) error {
		return m.err
	}

	func (m *MockEventUseCase) UploadUsecase(filename string, file io.Reader) (string, error) {
		if m.err != nil {
			return "", m.err
		}
		return "https://mock-bucket.s3.amazonaws.com/" + filename, nil
	}

	// A função de setup agora usa a interface
	func newMockEventUseCase(events []dto.EventResponseDTO, err error) usecase.IEventUsecase {
		return &MockEventUseCase{
			events: events,
			err:    err,
		}
	}

	func setupTestController(events []dto.EventResponseDTO, mockError error) (*gin.Engine, *controller.EventController) {
		gin.SetMode(gin.TestMode)
		router := gin.New()
		mockUseCase := newMockEventUseCase(events, mockError)
		controller := controller.NewEventController(mockUseCase)
		return router, &controller
	}

	// ... (Todos os seus testes `TestListAllEvent_*` permanecem iguais) ...

	func TestListAllEvent_Success(t *testing.T) {
		// Arrange
		mockEvents := []dto.EventResponseDTO{
			{Id: "1", Name: "Teste Event 1"},
			{Id: "2", Name: "Teste Event 2"},
		}
		router, controller := setupTestController(mockEvents, nil)
		router.GET("/events", controller.ListAllEvent)

		//Act
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/events", nil)
		router.ServeHTTP(w, req)

		// Assert
		assert.Equal(t, http.StatusOK, w.Code)
		var response []dto.EventResponseDTO
		err := json.Unmarshal(w.Body.Bytes(), &response)
		assert.NoError(t, err)
		assert.Equal(t, mockEvents, response)
	}

	func TestListAllEvent_Error(t *testing.T) {
		// Arrange
		mockError := fmt.Errorf("erro ao buscar eventos")
		router, controller := setupTestController(nil, mockError)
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

	func TestListAllEvent_EmptyList(t *testing.T) {
		// Arrange
		router, controller := setupTestController([]dto.EventResponseDTO{}, nil)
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