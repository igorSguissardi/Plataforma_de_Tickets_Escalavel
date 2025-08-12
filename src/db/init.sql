-- Cria o banco de dados se ele não existir
CREATE DATABASE eventos_db_teste;

-- Cria um novo usuário
CREATE USER api_user WITH PASSWORD 'senha_segura';

-- Concede privilégios ao usuário no banco de dados
GRANT ALL PRIVILEGES ON DATABASE eventos_db_teste TO api_user;