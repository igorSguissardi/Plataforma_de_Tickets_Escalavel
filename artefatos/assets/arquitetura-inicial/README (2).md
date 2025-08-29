# Como executar o Microsserviço de Eventos

Este guia descreve como executar o microsserviço de eventos em conjunto com o banco de dados usando Docker.

## Pré-requisitos.

- Docker e Docker Compose instalados.

## Passos

1.  **Crie a rede Docker:**

    É necessário criar uma rede `bridge` para que os contêineres possam se comunicar. O nome da rede, conforme definido nos arquivos `docker-compose.yml`, é `connection`.

    ```bash
    docker network create project-network
    ```

2.  **Execute o contêiner do banco de dados:**

    Navegue até o diretório `src/db` e execute o Docker Compose para iniciar o banco de dados.

    ```bash
    cd ../../db
    docker-compose up -d
    ```

3.  **Execute o contêiner do microsserviço de eventos:**

    Depois, navegue até o diretório `src/microservices/events` e execute o Docker Compose para iniciar a aplicação. O comando `--build` garante que a imagem será construída caso ainda não exista ou precise ser atualizada.

    ```bash
    cd ../microservices/events
    docker-compose up -d --build
    ```

Após seguir esses passos, o microsserviço de eventos estará rodando na porta 8000 e se comunicando com o banco de dados na mesma rede Docker.

---

## API: rotas e payloads

Base path: `/events`

### POST /events
Cria um novo evento.
- Content-Type: application/json
- Payload exemplo:

```json
{
    "Name": "Show da Banda",
    "Description": "Um show incrível",
    "Event_Date": "2025-09-30T20:00:00Z",
    "Image_URL": "https://example.com/image.jpg",
    "Genre": "Rock",
    "Location": {
        "City": "São Paulo",
        "State": "SP",
        "Address": "Av. Exemplo, 123",
        "Capacity": 5000
    },
    "Organizer": {
        "Name": "Organizador",
        "Email": "org@example.com",
        "Phone": "+5511999999999"
    },
    "Tickets": [
        {"Sector": "A", "Type": "VIP", "Price": 200.0, "Quantity": 100},
        {"Sector": "B", "Type": "Normal", "Price": 80.0, "Quantity": 400}
    ]
}
```

### POST /events/upload
Faz upload de um arquivo (campo `file`) e retorna a URL do S3.
- Content-Type: multipart/form-data
- Form field: `file`
- Response exemplo:

```json
{"url":"https://events-microsservice-bucket.s3.us-east-1.amazonaws.com/filename.jpg"}
```

### GET /events/:id
Retorna um evento por ID.

### GET /events
Lista todos os eventos.

### DELETE /events/:id
Deleta um evento por ID.

## Testes via curl

- Criar evento:
```bash
curl -X POST http://localhost:8000/events \
    -H "Content-Type: application/json" \
    -d '{"Name":"Show","Description":"desc","Event_Date":"2025-09-30T20:00:00Z","Image_URL":"https://example.com/image.jpg","Genre":"Rock","Location":{"City":"Sao Paulo","State":"SP","Address":"Av. Exemplo","Capacity":5000},"Organizer":{"Name":"Org","Email":"org@example.com","Phone":"+5511999999"},"Tickets":[{"Sector":"A","Type":"VIP","Price":200.0,"Quantity":100}]}'
```

- Upload arquivo:
```bash
curl -X POST http://localhost:8000/events/upload -F "file=@/path/to/file.jpg"
```

Consulte o código em `apps/basica/events/controller/events_controller.go` e `apps/basica/events/dto/events_dto.go`.
