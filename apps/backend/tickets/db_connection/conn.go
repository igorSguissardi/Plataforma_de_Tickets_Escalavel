package db_connection

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/joho/godotenv"
)

// LoadEnv carrega as variáveis de ambiente de um arquivo .env.
// Ele tenta carregar o arquivo do diretório atual e, se falhar, do diretório pai.
func LoadEnv() {
	err := godotenv.Load()
	if err != nil {
		err = godotenv.Load("../.env")
		if err != nil {
			log.Fatal("env não encontrada")
		}
	}
}

// ConnectDynamoDB inicializa o cliente DynamoDB usando variáveis de ambiente
func ConnectDynamoDB() (*dynamodb.Client, error) {
	LoadEnv()
	cfg, err := config.LoadDefaultConfig(
		context.TODO(),
		config.WithRegion(os.Getenv("AWS_REGION")),
	)
	if err != nil {
		log.Printf("Erro ao carregar configuração AWS: %v\n", err)
		return nil, err
	}
	client := dynamodb.NewFromConfig(cfg)
	fmt.Println("Conectado com sucesso ao DynamoDB!")
	return client, nil
}
