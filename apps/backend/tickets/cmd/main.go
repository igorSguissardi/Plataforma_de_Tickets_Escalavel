package main

import (
	"tickets/db_connection"
)

func main() {
	db, err := dbconnection.ConnectDB()
	if err != nil {
		panic("Falha ao conectar ao banco de dados!")
	}
}


