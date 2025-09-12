package connection

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/joho/godotenv"
	"github.com/redis/go-redis/v9"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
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

// ConnectDB estabelece uma conexão com o banco de dados PostgreSQL.
// Ele utiliza as variáveis de ambiente carregadas por LoadEnv para configurar a string de conexão (DSN).
// Retorna uma instância de *gorm.DB e um erro, se houver.
func ConnectDB() (*gorm.DB, error) {
	LoadEnv()
	host := os.Getenv("DB_HOST")
	user := os.Getenv("DB_USER")
	password := os.Getenv("DB_PASSWORD")
	dbname := os.Getenv("DB_NAME")
	port := os.Getenv("DB_PORT")
	sslmode := os.Getenv("DB_SSLMODE")

	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=%s", host, user, password, dbname, port, sslmode)
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	return db, err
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

func ConnectMemoryDB() *redis.Client {
	rdb := redis.NewClient(&redis.Options{
		Addr:     "redis:6379",
		Password: "",
		DB:       0,
	})
	_, err := rdb.Ping(context.Background()).Result()
	if err != nil {
		panic(fmt.Sprintf("Erro ao conectar no MemoryDB: %v", err))
	}
	fmt.Println("deu bom tropa")
	return rdb
}
