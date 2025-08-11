package main

import (
	dbconnection "events/db_connection"
	"fmt"

	"github.com/gin-gonic/gin"
)

func main() {
	server := gin.Default()
	dbConnection, err := dbconnection.ConnectDB()
	if err != nil {
		panic(err)
	}
	fmt.Println(dbConnection)
	server.Run(":8000")
}
