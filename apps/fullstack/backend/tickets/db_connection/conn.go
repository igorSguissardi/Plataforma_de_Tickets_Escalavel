package dbconnection

import (
	"fmt"
	"log"
	"os"

	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// LoadEnv carrega as variáveis de ambiente do arquivo `.env`.
// Primeiro tenta carregar do diretório atual, caso não encontre,
// tenta carregar do diretório pai. Se ainda assim falhar, encerra o programa.
func LoadEnv() {
	err := godotenv.Load()
	if err != nil {
		err = godotenv.Load("../.env")
		if err != nil {
			log.Fatal("env não encontrada")
		}
	}
}

// ConnectDB realiza a conexão com o banco de dados PostgreSQL usando GORM.
// Ele lê as variáveis de ambiente definidas no arquivo `.env` (como host, usuário, senha etc.),
// monta a string de conexão (DSN) e retorna uma instância do *gorm.DB.
func ConnectDB() (*gorm.DB, error) {
	LoadEnv()
	host := os.Getenv("DB_HOST")
	user := os.Getenv("DB_USER")
	password := os.Getenv("DB_PASSWORD")
	dbname := os.Getenv("DB_NAME")
	port := os.Getenv("DB_PORT")
	sslmode := os.Getenv("DB_SSLMODE")

	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
		host, user, password, dbname, port, sslmode,
	)
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	fmt.Println("teste")

	return db, err
}
