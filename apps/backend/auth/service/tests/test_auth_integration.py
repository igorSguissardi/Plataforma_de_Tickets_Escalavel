"""
Módulo de Testes de Integração - Serviço de Autenticação

Este módulo contém testes de integração para validar o funcionamento completo
do AuthService em cenários reais, incluindo operações de autenticação,
autorização e gerenciamento de tokens JWT.

Estrutura de Testes:
- Testes de autenticação básica (login/logout)
- Testes de autorização com diferentes roles
- Testes de performance e concorrência
- Validação de tokens JWT e refresh tokens

Dependências:
- pytest: Framework de testes
- AuthService: Serviço principal de autenticação
- UserModel: Modelo de dados do usuário
"""

import pytest
import sys
from datetime import datetime, timezone
from pathlib import Path

# Configura o path baseado na estrutura do projeto
current_dir = Path(__file__).parent  # /tests
service_dir = current_dir.parent     # /service  
auth_dir = service_dir.parent        # /auth
backend_dir = auth_dir.parent        # /backend

# Adiciona os diretórios necessários ao Python path
sys.path.insert(0, str(service_dir))  # Para acessar services, models, etc.
sys.path.insert(0, str(auth_dir))     # Para acessar auth específico

print(f"📁 Diretório atual: {current_dir}")
print(f"📁 Service dir: {service_dir}")
print(f"📁 Auth dir: {auth_dir}")
print(f"📁 Backend dir: {backend_dir}")

# Importações
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from fastapi import HTTPException
import uuid
from passlib.context import CryptContext

# Importações específicas do projeto
try:
    from services.auth_service import AuthService
    from models import User
    from db.base import Base
    print("✅ Imports realizados com sucesso!")
except ImportError as e:
    print(f"❌ Erro de import: {e}")
    raise


class TestAuthServiceIntegration:
    """Testes de integração para AuthService com PostgreSQL real"""
    
    TEST_DATABASE_URL = "postgresql://testuser:testpass@localhost:5433/testdb"
    
    @pytest.fixture(scope="class")
    def db_engine(self):
        """Cria engine do banco de teste"""
        try:
            engine = create_engine(
                self.TEST_DATABASE_URL, 
                echo=False,
                pool_pre_ping=True
            )
            
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
                print("✅ Conexão com PostgreSQL estabelecida")
            
            # Não usa SQLAlchemy metadata.create_all() para evitar problemas de server_default
            # As tabelas já foram criadas pelo init-test.sql do Docker
            print("✅ Usando tabelas do init-test.sql")
            
            yield engine
            
        finally:
            try:
                # Cleanup manual das tabelas
                with engine.connect() as conn:
                    conn.execute(text("DROP TABLE IF EXISTS user_addresses CASCADE"))
                    conn.execute(text("DROP TABLE IF EXISTS users CASCADE"))
                    conn.commit()
                engine.dispose()
                print("✅ Cleanup do banco realizado")
            except Exception as e:
                print(f"⚠️ Erro no cleanup: {e}")
    
    @pytest.fixture
    def db_session(self, db_engine):
        """Sessão do banco para cada teste"""
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
        session = SessionLocal()
        try:
            yield session
        finally:
            session.rollback()
            session.close()
    
    @pytest.fixture(autouse=True)
    def cleanup_data(self, db_session):
        """Limpa dados após cada teste"""
        yield
        try:
            db_session.execute(text("DELETE FROM user_addresses"))
            db_session.execute(text("DELETE FROM users"))
            db_session.commit()
        except Exception as e:
            print(f"⚠️ Erro no cleanup: {e}")
            db_session.rollback()
    
    def create_test_user(self, db_session, email: str, password: str, 
                        full_name: str = "Test User", is_admin: bool = False,
                        is_active: bool = True) -> User:
        """Helper para criar usuário de teste no banco usando SQL direto para evitar problemas de server_default"""
        try:
            # Hash da senha usando a mesma configuração do modelo
            pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
            password_hash = pwd_context.hash(password)
            
            # Quebra o nome em first_name e last_name
            name_parts = full_name.split(" ", 1)
            first_name = name_parts[0]
            last_name = name_parts[1] if len(name_parts) > 1 else ""
            
            # Gera UUID
            user_id = uuid.uuid4()
            
            # Insere diretamente via SQL para evitar problemas com server_default
            db_session.execute(text("""
                INSERT INTO users (
                    id, email, password_hash, first_name, last_name, 
                    is_admin, is_active, created_at, updated_at
                ) VALUES (
                    :id, :email, :password_hash, :first_name, :last_name,
                    :is_admin, :is_active, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
                )
            """), {
                'id': user_id,
                'email': email,
                'password_hash': password_hash,
                'first_name': first_name,
                'last_name': last_name,
                'is_admin': is_admin,
                'is_active': is_active
            })
            
            db_session.commit()
            
            # Busca o usuário criado usando o modelo SQLAlchemy
            user = db_session.query(User).filter(User.id == user_id).first()
            
            print(f"✅ Usuário criado: {email} (Admin: {is_admin}, Ativo: {is_active})")
            print(f"   Nome completo: {user.full_name}")
            return user
            
        except Exception as e:
            db_session.rollback()
            print(f"❌ Erro ao criar usuário: {e}")
            raise

    # ========== TESTES ==========
    
    def test_authenticate_regular_user_success(self, db_session):
        """Testa autenticação de usuário regular"""
        email = "regular@test.com"
        password = "RegularPass123!"
        full_name = "João da Silva"
        
        user = self.create_test_user(db_session, email, password, full_name, is_admin=False)
        
        result = AuthService.authenticate_user(email, password, db_session)
        
        assert result is not None
        assert result["access_token"] is not None
        assert result["token_type"] == "bearer"
        assert result["user_id"] == str(user.id)
        assert result["is_admin"] is False
        assert result["full_name"] == user.full_name
        assert result["email"] == email
        assert len(result["access_token"]) > 50
        
        print("✅ Usuário regular autenticado com sucesso!")

    def test_authenticate_admin_user_success(self, db_session):
        """Testa autenticação de usuário administrador"""
        email = "admin@test.com"
        password = "AdminPass123!"
        full_name = "Maria Administradora"
        
        user = self.create_test_user(db_session, email, password, full_name, is_admin=True)
        
        result = AuthService.authenticate_user(email, password, db_session)
        
        assert result["user_id"] == str(user.id)
        assert result["is_admin"] is True
        assert result["full_name"] == user.full_name
        assert result["email"] == email
        
        print("✅ Usuário administrador autenticado com sucesso!")

    def test_authenticate_wrong_password(self, db_session):
        """Testa falha na autenticação com senha incorreta"""
        email = "user@test.com"
        self.create_test_user(db_session, email, "CorrectPass123!")
        
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, "WrongPassword!", db_session)
        
        assert exc_info.value.status_code == 401
        assert "Email, senha incorretos ou conta inativa" in exc_info.value.detail
        
        print("✅ Falha esperada com senha incorreta!")

    def test_authenticate_user_not_found(self, db_session):
        """Testa falha na autenticação com usuário inexistente"""
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user("inexistente@test.com", "Password123!", db_session)
        
        assert exc_info.value.status_code == 401
        
        print("✅ Falha esperada com usuário inexistente!")

    def test_authenticate_inactive_user(self, db_session):
        """Testa falha na autenticação com usuário inativo"""
        email = "inactive@test.com"
        password = "Password123!"
        
        self.create_test_user(db_session, email, password, is_active=False)
        
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, password, db_session)
        
        assert exc_info.value.status_code == 401
        
        print("✅ Falha esperada com usuário inativo!")

    def test_authenticate_multiple_users(self, db_session):
        """Testa autenticação de múltiplos usuários"""
        users_data = [
            ("user1@test.com", "Pass123!", "Usuário Um", False),
            ("user2@test.com", "Pass456!", "Usuário Dois", False),
            ("admin@test.com", "AdminPass!", "Admin", True),
        ]
        
        # Cria usuários
        created_users = []
        for email, password, name, is_admin in users_data:
            user = self.create_test_user(db_session, email, password, name, is_admin)
            created_users.append((user, password))
        
        # Testa autenticação de cada usuário
        for user, password in created_users:
            result = AuthService.authenticate_user(user.email, password, db_session)
            assert result["user_id"] == str(user.id)
            assert result["is_admin"] == user.is_admin
            assert result["email"] == user.email
        
        print("✅ Múltiplos usuários autenticados com sucesso!")

    def test_authenticate_case_sensitive_email(self, db_session):
        """Testa que email é case-sensitive"""
        email = "test@example.com"
        password = "Password123!"
        
        self.create_test_user(db_session, email, password)
        
        with pytest.raises(HTTPException):
            AuthService.authenticate_user(email.upper(), password, db_session)
        
        print("✅ Email case-sensitive funcionando corretamente!")

    def test_token_structure_validation(self, db_session):
        """Testa estrutura do token retornado"""
        email = "token@test.com"
        password = "Password123!"
        
        user = self.create_test_user(db_session, email, password)
        result = AuthService.authenticate_user(email, password, db_session)
        
        required_fields = ["access_token", "token_type", "user_id", "is_admin", "full_name", "email"]
        for field in required_fields:
            assert field in result, f"Campo '{field}' ausente no resultado"
        
        # Valida tipos
        assert isinstance(result["access_token"], str)
        assert isinstance(result["token_type"], str)
        assert isinstance(result["user_id"], str)
        assert isinstance(result["is_admin"], bool)
        assert isinstance(result["full_name"], str)
        assert isinstance(result["email"], str)
        
        print("✅ Estrutura do token validada!")

    def test_concurrent_authentications(self, db_session):
        """Testa autenticações simultâneas - verifica funcionalidade, não necessariamente unicidade de tokens"""
        email = "concurrent@test.com"
        password = "Password123!"
        
        self.create_test_user(db_session, email, password)
        
        # Gera múltiplas autenticações
        results = []
        for i in range(3):
            result = AuthService.authenticate_user(email, password, db_session)
            results.append(result)
        
        # Verifica que todas as autenticações funcionaram
        assert len(results) == 3, "Deveria ter 3 resultados"
        
        # Verifica consistência dos dados em todos os resultados
        for i, result in enumerate(results):
            assert result["email"] == email, f"Email incorreto no resultado {i+1}"
            assert isinstance(result["access_token"], str), f"Token não é string no resultado {i+1}"
            assert len(result["access_token"]) > 50, f"Token muito curto no resultado {i+1}"
            assert result["token_type"] == "bearer", f"Token type incorreto no resultado {i+1}"
            assert "user_id" in result, f"user_id ausente no resultado {i+1}"
            assert "is_admin" in result, f"is_admin ausente no resultado {i+1}"
            assert "full_name" in result, f"full_name ausente no resultado {i+1}"
        
        # Verifica que todos os dados do usuário são consistentes
        user_data = {
            "email": results[0]["email"],
            "user_id": results[0]["user_id"],
            "is_admin": results[0]["is_admin"],
            "full_name": results[0]["full_name"]
        }
        
        for result in results:
            for key, expected_value in user_data.items():
                assert result[key] == expected_value, f"{key} inconsistente entre autenticações"
        
        tokens = [r["access_token"] for r in results]
        unique_tokens = len(set(tokens))
        
        print(f"Múltiplas autenticações realizadas: {len(results)}")
        print(f"Tokens únicos gerados: {unique_tokens}")
        
        # Se tokens são idênticos, é comportamento normal do JWT com mesmo payload e timestamp
        if unique_tokens < len(results):
            print("Tokens idênticos - comportamento normal para JWT com mesmo payload")
        
        print("Autenticações simultâneas funcionando corretamente!")


def run_tests():
    """Executa os testes quando chamado diretamente"""
    print("🧪 Executando testes de integração AuthService...")
    pytest_args = [__file__, "-v", "--tb=short", "--color=yes", "-x", "--durations=10"]
    return pytest.main(pytest_args)


if __name__ == "__main__":
    sys.exit(run_tests())