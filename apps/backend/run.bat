docker-compose down
cd db
docker-compose up -d
cd ../tickets
docker-compose up -d --build