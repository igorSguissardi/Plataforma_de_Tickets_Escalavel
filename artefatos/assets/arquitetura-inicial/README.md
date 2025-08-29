# Tickets Service

Este documento descreve as rotas disponíveis no microserviço Tickets, seus payloads e respostas exemplos.

Base path: `/` (ou prefixado por Nginx como `/tickets`)

## Rotas.

### POST /createTickets
Cria tipos de tickets em lote.
- Request JSON (array):

```json
[
  {
    "sector": "A",
    "type": "VIP",
    "price": 150.0,
    "event_id": "event-123",
    "quantity": 10
  },
  {
    "sector": "B",
    "type": "Normal",
    "price": 50.0,
    "event_id": "event-123",
    "quantity": 100
  }
]
```

- Success response: 201 Created
```json
[´
  {"ticket_type_id":"tt-1","sector":"A","type":"VIP","price":150.0,"event_id":"event-123","quantity":10},
  {"ticket_type_id":"tt-2","sector":"B","type":"Normal","price":50.0,"event_id":"event-123","quantity":100}
]
```

### POST /buyTicket
Compra um ticket de um tipo específico.
- Request JSON:

```json
{
  "ticket_type_id": "tt-1",
  "user_id": "user-123"
}
```

- Success response: 200 OK
```json
{"message": "compra realizada com sucesso"}
```

- Error cases:
  - 400 Bad Request: payload inválido
  - 404 Not Found: sem tickets disponíveis
  - 500 Internal Server Error: erro interno

### GET /tickets/event/:eventID
Retorna todos os tickets para um evento.
- Example: `GET /tickets/event/event-123`
- Response: 200 OK
```json
[
  {"ticket_id":1, "ticket_type": {"ticket_type_id":"tt-1","sector":"A","type":"VIP","price":150.0,"event_id":"event-123","status":"available"}},
  {"ticket_id":2, "ticket_type": {"ticket_type_id":"tt-2","sector":"B","type":"Normal","price":50.0,"event_id":"event-123","status":"available"}}
]
```

### GET /tickets/user/:userID
Retorna todos os tickets de um usuário.
- Example: `GET /tickets/user/user-123`
- Response: 200 OK
```json
[
  {"ticket_id":10, "ticket_type": {"ticket_type_id":"tt-1","sector":"A","type":"VIP","price":150.0,"event_id":"event-123","status":"used"}},
  {"ticket_id":11, "ticket_type": {"ticket_type_id":"tt-2","sector":"B","type":"Normal","price":50.0,"event_id":"event-456","status":"available"}}
]
```

### GET /tickets/:id
Retorna ticket por id.
- Example: `GET /tickets/123`
- Response: 202 Accepted
```json
{"ticket_id":123,"ticket_type":{"ticket_type_id":"tt-1","sector":"A","type":"VIP","price":150.0,"event_id":"event-123","status":"available"}}
```

## Observações
- O serviço espera JSON válido e usa validações `binding:"required"` nos DTOs.
- Variáveis de ambiente esperadas (exemplo `.env`):
```
DB_HOST=database
DB_PORT=5432
DB_USER=tickets_app
DB_PASSWORD=ticketspassword
DB_NAME=tickets_db
DB_SSLMODE=disable
PORT=8001
```

## Testes via curl
- Criar tickets:
```bash
curl -X POST http://localhost:8001/createTickets -H "Content-Type: application/json" -d '[{"sector":"A","type":"VIP","price":150.0,"event_id":"event-123","quantity":10}]'
```

- Comprar ticket:
```bash
curl -X POST http://localhost:8001/buyTicket -H "Content-Type: application/json" -d '{"ticket_type_id":"tt-1","user_id":"user-123"}'
```

- Listar tickets de evento:
```bash
curl http://localhost:8001/tickets/event/event-123
```

- Listar tickets de usuário:
```bash
curl http://localhost:8001/tickets/user/user-123
```

- Obter ticket por id:
```bash
curl http://localhost:8001/tickets/123
```

## Contato
Para dúvidas sobre o contrato destas rotas, veja `apps/backend/tickets/controllers/ticketController.go` e os DTOs em `apps/backend/tickets/dto/`.
