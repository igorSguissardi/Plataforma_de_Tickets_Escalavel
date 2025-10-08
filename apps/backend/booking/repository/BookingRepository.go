package repository
// Package repository implementa a camada de persistência do microsserviço de reservas.
// Esta camada é responsável por:
// - Interagir diretamente com o banco de dados Redis
// - Serializar/deserializar dados de sessões
// - Gerenciar operações CRUD de sessões de reserva
// - Implementar TTL (Time To Live) automático para sessões temporárias
//
// O Redis é utilizado como armazenamento em memória para sessões de reserva
// devido à natureza temporária e alta performance requerida.

import (
	"booking-microservice/models"
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

type BookingRepository struct {
	connection *redis.Client
}

func NewBookingRepository(conn *redis.Client) BookingRepository {
	return BookingRepository{
		connection: conn,
	}
}

func (br *BookingRepository) CreateSession(session models.BookingSession) error {
	data, _ := json.Marshal(session)
	err := br.connection.Set(
		context.Background(), session.Id, data, time.Until(session.Expires_At),
	).Err()
	return err
}

func (br *BookingRepository) UpdateSession(sessionId string, session models.BookingSession) error {
	data, _ := json.Marshal(session)
	err := br.connection.Set(
		context.Background(), sessionId, data, time.Until(session.Expires_At),
	).Err()
	return err
}

func (br *BookingRepository) GetDataBySessionId(session string) (*models.BookingSession, error) {
	val, err := br.connection.Get(context.Background(), session).Result()
	if err == redis.Nil {
		fmt.Println("Chave não encontrada")
		return nil, nil
	} else if err != nil {
		return nil, err
	}

	fmt.Println("Valor encontrado:", val)

	var booking models.BookingSession
	err = json.Unmarshal([]byte(val), &booking)
	if err != nil {
		return nil, err
	}

	return &booking, nil
}
