package main

import (
	dbconnection "tickets/db_connection"
)

func main() {
	_, err := dbconnection.ConnectDynamoDB()
	if err != nil {
		panic(err)
	}
}