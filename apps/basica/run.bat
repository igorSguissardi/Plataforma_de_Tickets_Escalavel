cd apps/basica/db
docker-compose up -d
cd ../microservices/events
docker-compose up -d --build
cd ../../frontend
docker-compose up -d --build


