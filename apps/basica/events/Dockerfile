# syntax=docker/dockerfile:1

FROM golang:1.24.5

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY .env .
COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o /app/main ./cmd/main.go

EXPOSE 8000

# Run
CMD ["/app/main"]