-- Cria usuário da aplicação
CREATE USER tickets_app WITH ENCRYPTED PASSWORD 'tickets_pass';

GRANT ALL PRIVILEGES ON DATABASE tickets_db TO tickets_app;

-- Ajusta ownership do banco
ALTER DATABASE tickets_db OWNER TO tickets_app;

-- Cria a tabela de ingressos
CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    sector VARCHAR(100) NOT NULL,
    type VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT NOT NULL,
    event_id VARCHAR(100) NOT NULL,
    user_id VARCHAR(100)
);
