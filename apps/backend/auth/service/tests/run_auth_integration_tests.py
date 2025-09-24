# run_auth_integration_tests.py
"""
Script para executar testes de integração do AuthService
Configurado para a estrutura: apps/backend/auth/service/tests/
Versão corrigida para resolver problemas de esquema SQLAlchemy vs PostgreSQL
"""
import os
import sys
import subprocess
import time
import psycopg2
from pathlib import Path


def setup_python_path():
    """Configura o Python path baseado na estrutura do projeto"""
    current_dir = Path(__file__).parent  # /tests
    service_dir = current_dir.parent     # /service
    auth_dir = service_dir.parent        # /auth
    backend_dir = auth_dir.parent        # /backend
    
    # Adiciona ao Python path
    paths_to_add = [str(service_dir), str(auth_dir)]
    
    for path in paths_to_add:
        if path not in sys.path:
            sys.path.insert(0, path)
    
    print(f"📁 Python paths configurados:")
    print(f"   Service: {service_dir}")
    print(f"   Auth: {auth_dir}")
    
    return service_dir, auth_dir, backend_dir


def check_dependencies():
    """Verifica se as dependências estão instaladas"""
    required_packages = [
        'pytest', 'sqlalchemy', 'psycopg2', 
        'fastapi', 'bcrypt', 'pytest-cov', 'passlib'
    ]
    
    missing = []
    for package in required_packages:
        try:
            if package == 'bcrypt':
                import bcrypt
            elif package == 'passlib':
                import passlib
            else:
                __import__(package.replace('-', '_'))
            print(f"✅ {package}")
        except ImportError:
            missing.append(package)
            print(f"❌ {package}")
    
    if missing:
        print(f"\n📦 Instalando pacotes faltantes: {', '.join(missing)}")
        for package in missing:
            try:
                subprocess.run([
                    sys.executable, "-m", "pip", "install", package
                ], check=True, capture_output=True)
                print(f"✅ {package} instalado")
            except subprocess.CalledProcessError:
                print(f"❌ Falha ao instalar {package}")
                return False
    
    return True


def create_docker_compose():
    """Cria arquivo docker-compose para PostgreSQL de teste"""
    compose_content = '''version: '3.8'

services:
  postgres-test:
    image: postgres:15-alpine
    container_name: postgres-test-auth
    environment:
      POSTGRES_DB: testdb
      POSTGRES_USER: testuser
      POSTGRES_PASSWORD: testpass
    ports:
      - "5433:5432"
    volumes:
      - ./init-test.sql:/docker-entrypoint-initdb.d/init.sql
    command: |
      postgres 
      -c log_statement=all 
      -c log_destination=stderr 
      -c logging_collector=off
      -c shared_preload_libraries=''
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U testuser -d testdb"]
      interval: 2s
      timeout: 2s
      retries: 20
'''
    
    # SQL corrigido para compatibilidade com SQLAlchemy
    sql_content = '''-- Inicialização do banco de teste
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Remove tabelas se existirem
DROP TABLE IF EXISTS user_addresses CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Tabela users com esquema compatível com SQLAlchemy
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    phone VARCHAR(20),
    birth_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela user_addresses
CREATE TABLE user_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    is_default BOOLEAN DEFAULT FALSE,
    street_address VARCHAR(255) NOT NULL,
    number VARCHAR(10),
    complement VARCHAR(100),
    neighborhood VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(2) NOT NULL,
    zip_code VARCHAR(10) NOT NULL,
    country VARCHAR(2) DEFAULT 'BR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);
CREATE INDEX idx_users_admin ON users(is_admin);
CREATE INDEX idx_user_addresses_user_id ON user_addresses(user_id);
CREATE INDEX idx_user_addresses_default ON user_addresses(is_default);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_addresses_updated_at BEFORE UPDATE ON user_addresses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Log de inicialização
INSERT INTO users (email, password_hash, first_name, last_name) 
VALUES ('setup@test.com', 'hash', 'Setup', 'Test') 
ON CONFLICT (email) DO NOTHING;

DELETE FROM users WHERE email = 'setup@test.com';

-- Confirma estrutura
SELECT 'Tabela users criada com ' || count(*) || ' colunas' as status 
FROM information_schema.columns 
WHERE table_name = 'users';

SELECT 'Tabela user_addresses criada com ' || count(*) || ' colunas' as status 
FROM information_schema.columns 
WHERE table_name = 'user_addresses';
'''
    
    current_dir = Path(__file__).parent
    
    compose_file = current_dir / "docker-compose.test.yml"
    with open(compose_file, "w", encoding='utf-8') as f:
        f.write(compose_content)
    
    sql_file = current_dir / "init-test.sql"
    with open(sql_file, "w", encoding='utf-8') as f:
        f.write(sql_content)
    
    print(f"✅ Arquivos Docker criados:")
    print(f"   {compose_file}")
    print(f"   {sql_file}")
    
    return compose_file


def check_postgres_connection(max_attempts=30):
    """Verifica conexão com PostgreSQL"""
    for attempt in range(max_attempts):
        try:
            conn = psycopg2.connect(
                host="localhost",
                port=5433,
                user="testuser",
                password="testpass", 
                database="testdb",
                connect_timeout=3
            )
            
            # Testa se as tabelas existem com esquema correto
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name = 'users' 
                    AND column_name IN ('first_name', 'last_name')
                    ORDER BY column_name
                """)
                columns = [row[0] for row in cur.fetchall()]
                
                if len(columns) == 2 and 'first_name' in columns and 'last_name' in columns:
                    conn.close()
                    return True
                else:
                    print(f"⚠️ Esquema incorreto. Colunas encontradas: {columns}")
            
            conn.close()
            
        except psycopg2.OperationalError:
            if attempt == 0:
                print("⏳ Aguardando PostgreSQL...")
            time.sleep(1)
        except Exception as e:
            print(f"⚠️ Erro na verificação: {e}")
            time.sleep(1)
    
    return False


def start_postgres():
    """Inicia PostgreSQL via Docker"""
    print("\n🚀 Configurando PostgreSQL para testes...")
    
    current_dir = Path(__file__).parent
    os.chdir(current_dir)
    
    try:
        # Para containers existentes
        subprocess.run([
            'docker-compose', '-f', 'docker-compose.test.yml', 'down', '-v'
        ], capture_output=True)
        
        # Remove imagens antigas para garantir recriação
        subprocess.run([
            'docker', 'system', 'prune', '-f'
        ], capture_output=True)
        
        print("🔄 Iniciando novo container PostgreSQL...")
        
        # Inicia novo container
        result = subprocess.run([
            'docker-compose', '-f', 'docker-compose.test.yml', 'up', '-d'
        ], check=True, capture_output=True, text=True)
        
        print("⏳ Aguardando PostgreSQL ficar disponível...")
        
        # Aguarda ficar disponível com verificação de esquema
        if check_postgres_connection():
            print("✅ PostgreSQL pronto com esquema correto!")
            return True
        else:
            print("❌ PostgreSQL não ficou disponível ou esquema incorreto")
            
            # Mostra logs para debug
            print("\n📋 Logs do container:")
            logs = subprocess.run([
                'docker-compose', '-f', 'docker-compose.test.yml', 'logs', '--tail=50'
            ], capture_output=True, text=True)
            print(logs.stdout)
            
            if logs.stderr:
                print("Erros:")
                print(logs.stderr)
            
            return False
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Erro ao iniciar PostgreSQL: {e}")
        if e.stdout:
            print(f"STDOUT: {e.stdout}")
        if e.stderr:
            print(f"STDERR: {e.stderr}")
        return False


def run_integration_tests():
    """Executa os testes de integração"""
    print("\n🧪 Executando testes de integração...")
    
    current_dir = Path(__file__).parent
    test_file = current_dir / "test_auth_integration.py"
    
    if not test_file.exists():
        print(f"❌ Arquivo de teste não encontrado: {test_file}")
        return False
    
    try:
        # Executa pytest com mais verbosidade
        result = subprocess.run([
            sys.executable, "-m", "pytest",
            str(test_file),
            "-v",
            "--tb=long",  # Mais detalhes nos erros
            "--color=yes",
            "--durations=10",
            "-s",  # Mostra prints
            "--no-header"
        ], text=True, capture_output=False)
        
        success = result.returncode == 0
        
        if success:
            print("\n🎉 Todos os testes passaram!")
        else:
            print(f"\n❌ Testes falharam (código: {result.returncode})")
        
        return success
        
    except Exception as e:
        print(f"❌ Erro ao executar testes: {e}")
        return False


def cleanup_postgres():
    """Para e remove o PostgreSQL de teste"""
    print("\n🧹 Limpando ambiente...")
    
    current_dir = Path(__file__).parent
    os.chdir(current_dir)
    
    try:
        subprocess.run([
            'docker-compose', '-f', 'docker-compose.test.yml', 'down', '-v'
        ], capture_output=True)
        print("✅ PostgreSQL removido")
    except Exception as e:
        print(f"⚠️ Erro na limpeza: {e}")


def verify_project_structure():
    """Verifica se a estrutura do projeto está correta"""
    current_dir = Path(__file__).parent
    service_dir = current_dir.parent
    
    required_files = [
        service_dir / "models" / "__init__.py",
        service_dir / "services" / "auth_service.py",
        service_dir / "db" / "base.py"
    ]
    
    missing_files = []
    for file_path in required_files:
        if file_path.exists():
            print(f"✅ {file_path.name} encontrado")
        else:
            print(f"❌ {file_path.name} NÃO encontrado em {file_path}")
            missing_files.append(str(file_path))
    
    if missing_files:
        print(f"\n⚠️ Arquivos ausentes:")
        for file in missing_files:
            print(f"   - {file}")
        print("\n💡 Verifique se você está executando o script do diretório correto")
        print("   e se os arquivos do projeto existem.")
        return False
    
    return True


def main():
    """Executa o pipeline completo de testes"""
    print("🔧 TESTES DE INTEGRAÇÃO - AuthService")
    print("=" * 50)
    
    # 1. Configura Python path
    service_dir, auth_dir, backend_dir = setup_python_path()
    
    # 2. Verifica estrutura do projeto
    print(f"\n📂 Verificando estrutura do projeto...")
    if not verify_project_structure():
        return False
    
    # 3. Verifica dependências
    print(f"\n📦 Verificando dependências...")
    if not check_dependencies():
        return False
    
    # 4. Cria arquivos Docker
    print(f"\n🐳 Configurando Docker...")
    compose_file = create_docker_compose()
    
    # 5. Inicia PostgreSQL
    if not start_postgres():
        print("\n❌ Falha ao iniciar PostgreSQL. Abortando testes.")
        return False
    
    try:
        # 6. Executa testes
        success = run_integration_tests()
        return success
        
    finally:
        # 7. Cleanup (opcional)
        print("\n" + "="*50)
        cleanup_choice = input("🤔 Remover PostgreSQL de teste? (y/N): ").lower().strip()
        if cleanup_choice in ['y', 'yes', 's', 'sim']:
            cleanup_postgres()
        else:
            print("💡 PostgreSQL mantido para debug")
            print("   Para conectar: psql -h localhost -p 5433 -U testuser -d testdb")
            print("   Para parar: docker-compose -f docker-compose.test.yml down")


if __name__ == "__main__":
    try:
        success = main()
        
        print("\n" + "="*50)
        if success:
            print("🎊 TODOS OS TESTES PASSARAM!")
            print("✅ AuthService está funcionando corretamente")
        else:
            print("💥 ALGUNS TESTES FALHARAM")
            print("⚠️ Verifique os logs acima para mais detalhes")
        
        sys.exit(0 if success else 1)
        
    except KeyboardInterrupt:
        print("\n⚠️ Interrompido pelo usuário")
        cleanup_postgres()
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Erro inesperado: {e}")
        import traceback
        traceback.print_exc()
        cleanup_postgres()
        sys.exit(1)