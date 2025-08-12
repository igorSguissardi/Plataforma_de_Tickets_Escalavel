CREATE DATABASE events_db;
CREATE USER events_app WITH PASSWORD 'eventspassword';
GRANT ALL PRIVILEGES ON DATABASE events_db TO events_app;