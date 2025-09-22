FROM golang:1.24.5

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY .env .
COPY . .

# garante que todas as deps estão resolvidas
RUN go mod tidy

RUN CGO_ENABLED=0 GOOS=linux go build -o /app/main ./cmd/main.go

EXPOSE 8000

CMD ["/app/main"]
