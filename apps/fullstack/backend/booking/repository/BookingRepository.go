package repository

// Package repository implementa a camada de persistência do microsserviço de reservas.
//
// O BookingRepository fornece métodos para criar, atualizar e recuperar sessões de reserva
// armazenadas no Redis. Ele atua como intermediário entre a camada de casos de uso e o banco de dados.


import (
	"booking-microservice/models"
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

// BookingRepository é responsável por gerenciar a persistência de dados das sessões de reserva.
//
// Ele mantém uma conexão ativa com o Redis e disponibiliza operações básicas de CRUD
// (Create, Read e Update) para objetos do tipo BookingSession.


type BookingRepository struct {
	connection *redis.Client
}

// NewBookingRepository cria e retorna uma nova instância de BookingRepository.
//
// @param conn *redis.Client - Conexão ativa com o banco Redis.
// @returns BookingRepository - Instância configurada para manipular sessões no Redis.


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
