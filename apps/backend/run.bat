cd db
docker-compose up -d
cd ../tickets
docker network create project-network
docker-compose up -d --build