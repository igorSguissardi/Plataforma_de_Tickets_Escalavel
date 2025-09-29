CREATE DATABASE tickets_db;
CREATE USER tickets_app WITH PASSWORD 'ticketspassword';
GRANT ALL PRIVILEGES ON DATABASE tickets_db TO tickets_app;
ALTER DATABASE tickets_db OWNER TO tickets_app;
