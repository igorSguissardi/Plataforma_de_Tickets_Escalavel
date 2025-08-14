-- Banco para o microsserviço de autenticação e genenrenciamento de usuários

-- Criar extensão para UUID se necessário
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Criar tabela de usuários
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Dados pessoais
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    phone VARCHAR(20),
    birth_date DATE,
    
    -- Configurações da conta
    is_active BOOLEAN DEFAULT true,
    is_admin BOOLEAN DEFAULT false,
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de endereços dos usuários
CREATE TABLE IF NOT EXISTS user_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    is_default BOOLEAN DEFAULT false,
    
    -- Dados do endereço
    street_address VARCHAR(255) NOT NULL,
    number VARCHAR(10),
    complement VARCHAR(100),
    neighborhood VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(2) NOT NULL,
    zip_code VARCHAR(10) NOT NULL,
    country VARCHAR(2) DEFAULT 'BR',
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- INDICES ------------------------------------------------------------------------------------------

-- Criar índices básicos para performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON user_addresses(user_id);

-- Função para atualizar automaticamente o campo updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- TRIGGERS ------------------------------------------------------------------------------------------

-- Triggers para atualizar automaticamente o campo updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_addresses_updated_at 
    BEFORE UPDATE ON user_addresses 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();


-- SEEDS ------------------------------------------------------------------------------------------

-- Inserir dados de exemplo
INSERT INTO users (email, password_hash, first_name, last_name, cpf, phone, is_admin) VALUES
    ('admin@ticketshow.com', '$2b$12$example_admin_hash_here', 'Admin', 'Sistema', '000.000.000-00', '+5511999999999', true),
    ('joao.silva@email.com', '$2b$12$example_user_hash_here', 'João', 'Silva', '123.456.789-01', '+5511987654321', false),
    ('maria.santos@email.com', '$2b$12$example_user_hash_here', 'Maria', 'Santos', '987.654.321-09', '+5511123456789', false)
ON CONFLICT (email) DO NOTHING;

-- Inserir endereços de exemplo
INSERT INTO user_addresses (user_id, is_default, street_address, number, neighborhood, city, state, zip_code)
SELECT 
    u.id,
    true,
    'Rua das Flores',
    '123',
    'Centro',
    'São Paulo',
    'SP',
    '01234-567'
FROM users u WHERE u.email = 'joao.silva@email.com'
ON CONFLICT DO NOTHING;

INSERT INTO user_addresses (user_id, is_default, street_address, number, neighborhood, city, state, zip_code)
SELECT 
    u.id,
    true,
    'Av. Paulista',
    '1000',
    'Bela Vista',
    'São Paulo',
    'SP',
    '01310-100'
FROM users u WHERE u.email = 'maria.santos@email.com'
ON CONFLICT DO NOTHING;
