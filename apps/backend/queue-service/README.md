# Microsserviço de Fila de Espera Virtual (Queue Service)

Este microsserviço é responsável por gerenciar o fluxo de usuários para eventos de alta demanda, atuando como uma sala de espera virtual. Seu principal objetivo é proteger os serviços de backend (ex: Booking, Payment) contra sobrecargas durante picos de acesso, garantindo uma experiência de compra justa e estável para os usuários.

O serviço foi construído utilizando NestJS e os princípios da **Arquitetura Limpa**, garantindo alta testabilidade, manutenibilidade e separação de responsabilidades.

## Arquitetura

O projeto segue os preceitos da Arquitetura Limpa, dividindo o código nas seguintes camadas:
- **Domain:** Contém as entidades e regras de negócio mais puras, sem dependências externas.
- **Application:** Orquestra os fluxos de negócio (Casos de Uso) e define as interfaces (portas) para a camada de infraestrutura.
- **Infrastructure:** Implementa os detalhes técnicos, como controllers HTTP, gateways de WebSocket, comunicação com o banco de dados (Redis) e tarefas agendadas (cron jobs).

## Tecnologias Utilizadas

- **Framework:** [NestJS](https://nestjs.com/)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/)
- **Banco de Dados:** [Redis](https://redis.io/) (para gerenciamento da fila em memória)
- **Comunicação em Tempo Real:** WebSockets (`@nestjs/websockets`)
- **Agendamento de Tarefas:** `@nestjs/schedule` (Cron Jobs)

---

## Como Rodar o Projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) (v18+)
- [NPM](https://www.npmjs.com/)
- [Docker](https://www.docker.com/) (para rodar o Redis facilmente)

### 1. Configuração do Ambiente

Primeiro, crie um arquivo `.env` na raiz do projeto, baseado no `.env.example` (se houver). As variáveis principais são para a conexão com o Redis.

```bash
# .env
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3001
```

### 2. Iniciando o Redis com Docker

Em um terminal separado, inicie uma instância do Redis:
```bash
docker run --name redis-queue -p 6379:6379 -d redis
```

### 3. Instalando as Dependências

Navegue até a pasta do projeto e instale as dependências do Node.js:
```bash
npm install
```

### 4. Iniciando a Aplicação

Para iniciar o servidor em modo de desenvolvimento (com hot-reload):
```bash
npm run start:dev
```
O servidor estará disponível na porta especificada no arquivo `.env` (padrão: `3001`).

---

## Referência da API

### Endpoints HTTP

| Método | Rota                     | Descrição                                         |
|--------|--------------------------|-----------------------------------------------------|
| `POST` | `/queue/join`            | Adiciona um usuário à fila de espera de um evento.  |
| `GET`  | `/queue/status/:eventId/:userId` | Consulta a posição atual de um usuário na fila.     |
| `POST` | `/queue/validate-token`  | Valida um token de acesso emitido pela fila.        |

---

#### `POST /queue/join`
Adiciona um usuário à fila.

**Request Body:**
```json
{
  "userId": "user-123",
  "eventId": "taylor-swift-sao-paulo"
}
```

**Success Response (201):**
```json
{
  "message": "Você entrou na fila com sucesso.",
  "position": 1
}
```

---

#### `POST /queue/validate-token`
Usado por outros microsserviços para verificar se um usuário tem permissão para prosseguir com a compra.

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (201):**
```json
{
  "valid": true,
  "data": {
    "sub": "user-123",
    "eventId": "taylor-swift-sao-paulo",
    "iat": 1758683772,
    "exp": 1758684672
  }
}
```

### Eventos WebSocket

O serviço utiliza WebSockets para notificar o cliente em tempo real.

**URL de Conexão:** `ws://localhost:3001/queue/ws`

#### Eventos do Cliente para o Servidor

| Evento     | Descrição                                                                      | Payload Exemplo                                     |
|------------|----------------------------------------------------------------------------------|-----------------------------------------------------|
| `register` | Registra a conexão WebSocket a um `userId` para receber notificações diretas. | `{"event":"register", "data":{"userId":"user-123"}}`|

#### Eventos do Servidor para o Cliente

| Evento            | Descrição                                                                          | Payload Exemplo                                                                     |
|-------------------|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------|
| `registered`      | Confirmação de que o cliente foi registrado com sucesso.                             | `{"event":"registered", "data":"Você foi registrado com sucesso."}`                 |
| `accessGranted`   | Enviado quando é a vez do usuário. Contém o token de acesso para prosseguir.         | `{"event":"accessGranted", "data":{"token":"ey..."}}`                               |