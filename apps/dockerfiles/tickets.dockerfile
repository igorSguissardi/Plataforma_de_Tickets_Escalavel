FROM golang:1.25.0

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY .env .
COPY . .

# garante que todas dependências estejam resolvidas
RUN go mod tidy

RUN CGO_ENABLED=0 GOOS=linux go build -o /app/main ./cmd/main.go

EXPOSE 8001

CMD ["/app/main"]
