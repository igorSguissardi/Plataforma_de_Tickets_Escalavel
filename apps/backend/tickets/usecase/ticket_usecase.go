package usecase

import (
	"errors"
	"tickets/dto"
	"tickets/models"
	"tickets/repository"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// TicketUseCase representa a camada de regras de negócio para manipulação de tickets.
// Ele utiliza o repositório para persistir e recuperar dados do banco.
type TicketUseCase struct {
	ticketRepository repository.TicketRepository
}

// NewTicketUseCase cria uma nova instância de TicketUseCase com o repositório injetado.
func NewTicketUseCase(ticketRepo interface{}) TicketUseCase {
	return TicketUseCase{ticketRepository: ticketRepo.(repository.TicketRepository)}
}

// CreateTickets cria múltiplos tickets a partir de uma lista de TicketCreateDTO.
// Cada tipo de ticket recebe um TicketTypeID (UUID) único, e todos os tickets de
// uma mesma requisição compartilham esse ID. Retorna os tickets criados.
func (eu *TicketUseCase) CreateTickets(ticketDTO []dto.TicketCreateDTO) ([]models.Ticket, error) {
	total := 0
	for _, d := range ticketDTO {
		if d.Quantity > 0 {
			total += d.Quantity
		}
	}

	tickets := make([]models.Ticket, 0, total)

	for _, d := range ticketDTO {
		if d.Quantity <= 0 {
			continue
		}
		ticketUUID := uuid.New().String()
		for i := 0; i < d.Quantity; i++ {
			tickets = append(tickets, models.Ticket{
				Sector:       d.Sector,
				Type:         d.Type,
				Price:        d.Price,
				EventID:      d.EventID,
				Status:       "available",
				TicketTypeID: ticketUUID,
			})
		}
	}

	createdTickets, err := eu.ticketRepository.CreateTickets(tickets)
	if err != nil {
		return nil, err
	}

	return createdTickets, nil
}

// GetTicketsByEventID busca todos os tickets associados a um evento específico.
func (eu *TicketUseCase) GetTicketsByEventID(eventID string) ([]models.Ticket, error) {
	tickets, err := eu.ticketRepository.GetTicketsByEventID(eventID)
	if err != nil {
		return nil, err
	}

	return tickets, nil
}

// GetTicketTypesByEventID retorna a lista de tipos de ticket (TicketTypeInfo) de um evento.
// Faz a agregação por TicketTypeID, evitando duplicação e retornando apenas os metadados
// de cada tipo de ingresso.
func (eu *TicketUseCase) GetTicketTypesByEventID(eventID string) ([]dto.TicketTypeInfo, error) {
	tickets, err := eu.ticketRepository.GetTicketsByEventID(eventID)
	if err != nil {
		return nil, err
	}

	// Agregar por TicketTypeID
	m := make(map[string]dto.TicketTypeInfo)
	for _, t := range tickets {
		if _, exists := m[t.TicketTypeID]; !exists {
			m[t.TicketTypeID] = dto.TicketTypeInfo{
				TicketTypeID: t.TicketTypeID,
				Sector:       t.Sector,
				Type:         t.Type,
				Price:        t.Price,
				EventID:      t.EventID,
				Status:       t.Status,
			}
		}
	}

	res := make([]dto.TicketTypeInfo, 0, len(m))
	for _, v := range m {
		res = append(res, v)
	}

	return res, nil
}

// GetTicketsByUserID busca todos os tickets associados a um usuário específico.
func (eu *TicketUseCase) GetTicketsByUserID(userID string) ([]models.Ticket, error) {
	tickets, err := eu.ticketRepository.GetTicketsByUserID(userID)
	if err != nil {
		return nil, err
	}

	return tickets, nil
}

// GetTicketByID busca um ticket específico pelo seu ID.
func (eu *TicketUseCase) GetTicketByID(id uint) (models.Ticket, error) {
	ticket, err := eu.ticketRepository.GetTicketByID(id)
	if err != nil {
		return models.Ticket{}, err
	}

	return ticket, nil
}

// BuyTicket realiza a compra de um ticket de um determinado tipo (TicketTypeID).
// Ele busca um ticket disponível, bloqueia a linha no banco (via transação) e
// atualiza o status para "sold" atribuindo ao usuário. Caso não haja ingressos
// disponíveis, retorna erro.
func (eu *TicketUseCase) ReserveTicket(ticketTypeID string, userID string) (uint, error) {
	ticket, err := eu.ticketRepository.FindAvailableTicket(ticketTypeID, "available")
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return 0, errors.New("no available ticket")
		}
		return 0, err
	}
	if ticket == (models.Ticket{}) || ticket.ID == 0 {
		return 0, errors.New("no available ticket")
	}
	id, err := eu.ticketRepository.ReserveTicket(ticket, userID)
	if err != nil {
		return 0, err
	}
	return id, nil
}

// GetTicketsByTicketTypeId busca todos os tickets associados a um determinado TicketTypeID.
// Retorna a lista de tickets correspondentes ou um erro caso nenhum seja encontrado
// ou ocorra uma falha durante a consulta.
func (eu *TicketUseCase) GetTicketsByTicketTypeId(ticketTypeId string) (int, error) {
	tickets, err := eu.ticketRepository.GetTicketsByTicketTypeId(ticketTypeId, "available")
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return 0, errors.New("no tickets for this TicketTypeId")
		}
		return 0, err
	}
	return len(tickets), nil
}

// GetInventoryByEvent retorna a contagem de ingressos disponíveis por TicketTypeID para um evento.
func (eu *TicketUseCase) GetInventoryByEvent(eventID string) ([]dto.InventoryItemDTO, error) {
	tickets, err := eu.ticketRepository.GetTicketsByEventID(eventID)
	if err != nil {
		return nil, err
	}

	counts := make(map[string]int)
	for _, t := range tickets {
		if t.Status == "available" {
			counts[t.TicketTypeID]++
		}
	}

	res := make([]dto.InventoryItemDTO, 0, len(counts))
	for k, v := range counts {
		res = append(res, dto.InventoryItemDTO{TicketTypeID: k, AvailableCount: v})
	}

	return res, nil
}

// ReleaseTicket libera um ingresso (por ID) retornando-o ao status 'available'.
func (eu *TicketUseCase) ReleaseTicket(ticketID uint) error {
	// Verifica existência
	ticket, err := eu.ticketRepository.GetTicketByID(ticketID)
	if err != nil {
		return err
	}

	// Se já disponível, nada a fazer
	if ticket.Status == "available" {
		return nil
	}

	if err := eu.ticketRepository.ReleaseTicket(ticketID); err != nil {
		return err
	}
	return nil
}
