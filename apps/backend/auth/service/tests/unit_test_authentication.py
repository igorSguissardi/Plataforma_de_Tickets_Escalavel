"""
Testes unitários para o serviço de autenticação de usuários.

Este módulo contém testes abrangentes para validar o funcionamento correto do AuthService,
incluindo:
- Autenticação de usuários com credenciais válidas
- Tratamento de credenciais inválidas (email/senha incorretos)
- Validação de senhas com caracteres especiais
- Geração e validação de tokens de acesso
- Tratamento de erros e exceções de autenticação

"""

import pytest
import sys
from datetime import datetime, timezone
from pathlib import Path
from fastapi import HTTPException
import uuid
from unittest.mock import Mock, patch, MagicMock
from passlib.context import CryptContext

# Path setup
current_dir = Path(__file__).parent
service_dir = current_dir.parent
auth_dir = service_dir.parent
backend_dir = auth_dir.parent

sys.path.insert(0, str(service_dir))
sys.path.insert(0, str(auth_dir))

from services.auth_service import AuthService
from services.user_service import UserService
from models.User_model import User

class TestAuthentication:
    """
    Classe de testes para funcionalidades de autenticação de usuários.
    
    Testa cenários de sucesso e falha na autenticação, incluindo:
    - Login com credenciais válidas
    - Rejeição de credenciais inválidas
    - Geração de tokens de acesso
    - Validação de senhas com caracteres especiais
    """

    def create_mock_user(self, email, password, first_name="Test", last_name="User", is_admin=False, is_active=True):
        """Helper to create a mock user for testing"""
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        password_hash = pwd_context.hash(password)
        user_id = uuid.uuid4()

        user = Mock(spec=User)
        user.id = user_id
        user.email = email
        user.password_hash = password_hash
        user.first_name = first_name
        user.last_name = last_name
        user.is_admin = is_admin
        user.is_active = is_active
        user.full_name = f"{first_name} {last_name}"
        user.created_at = datetime.now(timezone.utc)
        user.updated_at = datetime.now(timezone.utc)

        # Mock the verify_password method
        user.verify_password = Mock(return_value=True)
        user.verify_password.side_effect = lambda pwd: pwd == password

        return user

    @patch('services.auth_service.UserService.get_user_by_email')
    @patch('services.auth_service.create_access_token')
    def test_authenticate_regular_user_success(self, mock_create_token, mock_get_user):
        email = "regular@test.com"
        password = "RegularPass123!"
        mock_db = Mock()

        # Create mock user
        user = self.create_mock_user(email, password, "João", "Silva")
        mock_get_user.return_value = user
        mock_create_token.return_value = "mock_token_123456789"

        # Test authenticate user
        result = AuthService.authenticate_user(email, password, mock_db)

        # Assertions
        assert result is not None
        assert result["access_token"] == "mock_token_123456789"
        assert result["token_type"] == "bearer"
        assert result["user_id"] == str(user.id)
        assert result["is_admin"] is False
        assert result["email"] == email
        assert result["full_name"] == "João Silva"

        # Verify mocks were called
        mock_get_user.assert_called_once_with(email, mock_db)
        user.verify_password.assert_called_once_with(password)

    @patch('services.auth_service.UserService.get_user_by_email')
    @patch('services.auth_service.create_access_token')
    def test_authenticate_admin_user_success(self, mock_create_token, mock_get_user):
        email = "admin@test.com"
        password = "AdminPass123!"
        mock_db = Mock()

        # Create mock admin user
        user = self.create_mock_user(email, password, "Maria", "Admin", is_admin=True)
        mock_get_user.return_value = user
        mock_create_token.return_value = "admin_token_123456789"

        # Test authenticate admin user
        result = AuthService.authenticate_user(email, password, mock_db)

        # Assertions
        assert result["user_id"] == str(user.id)
        assert result["is_admin"] is True
        assert result["email"] == email
        assert result["full_name"] == "Maria Admin"

        # Verify mocks were called
        mock_get_user.assert_called_once_with(email, mock_db)
        user.verify_password.assert_called_once_with(password)

    @patch('services.auth_service.UserService.get_user_by_email')
    def test_authenticate_wrong_password(self, mock_get_user):
        email = "user@test.com"
        correct_password = "CorrectPass123!"
        wrong_password = "WrongPassword!"
        mock_db = Mock()

        # Create mock user with correct password
        user = self.create_mock_user(email, correct_password)
        mock_get_user.return_value = user

        # Test authenticate with wrong password
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, wrong_password, mock_db)

        # Assertions
        assert exc_info.value.status_code == 401
        assert "Email, senha incorretos ou conta inativa" in exc_info.value.detail

        # Verify mocks were called
        mock_get_user.assert_called_once_with(email, mock_db)
        user.verify_password.assert_called_once_with(wrong_password)

    @patch('services.auth_service.UserService.get_user_by_email')
    def test_authenticate_user_not_found(self, mock_get_user):
        email = "inexistente@test.com"
        password = "Password123!"
        mock_db = Mock()

        # Mock user not found
        mock_get_user.return_value = None

        # Test authenticate non-existent user
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, password, mock_db)

        # Assertions
        assert exc_info.value.status_code == 401
        assert "Email, senha incorretos ou conta inativa" in exc_info.value.detail

        # Verify mocks were called
        mock_get_user.assert_called_once_with(email, mock_db)

    @patch('services.auth_service.UserService.get_user_by_email')
    def test_authenticate_inactive_user(self, mock_get_user):
        email = "inactive@test.com"
        password = "Password123!"
        mock_db = Mock()

        # Create mock inactive user
        user = self.create_mock_user(email, password, is_active=False)
        mock_get_user.return_value = user

        # Test authenticate inactive user
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, password, mock_db)

        # Assertions
        assert exc_info.value.status_code == 401
        assert "Email, senha incorretos ou conta inativa" in exc_info.value.detail

        # Verify mocks were called
        mock_get_user.assert_called_once_with(email, mock_db)

    @patch('services.auth_service.UserService.get_user_by_email')
    @patch('services.auth_service.create_access_token')
    def test_authenticate_multiple_users(self, mock_create_token, mock_get_user):
        users_data = [
            ("user1@test.com", "Pass123!", "Usuário", "Um", False),
            ("user2@test.com", "Pass456!", "Usuário", "Dois", False),
            ("admin@test.com", "AdminPass!", "Admin", "User", True),
        ]
        mock_db = Mock()

        # Create mock users
        created_users = []
        for email, password, first_name, last_name, is_admin in users_data:
            user = self.create_mock_user(email, password, first_name, last_name, is_admin)
            created_users.append((user, password))

        # Configure mock to return different users based on email
        def get_user_side_effect(email, db):
            for user, _ in created_users:
                if user.email == email:
                    return user
            return None

        mock_get_user.side_effect = get_user_side_effect
        mock_create_token.return_value = "mock_token_multiple"

        # Test authenticate each user
        for user, password in created_users:
            result = AuthService.authenticate_user(user.email, password, mock_db)
            assert result["user_id"] == str(user.id)
            assert result["is_admin"] == user.is_admin
            assert result["email"] == user.email
            assert result["full_name"] == user.full_name

    @patch('services.auth_service.UserService.get_user_by_email')
    @patch('services.auth_service.create_access_token')
    def test_token_structure_validation(self, mock_create_token, mock_get_user):
        email = "token@test.com"
        password = "Password123!"
        mock_db = Mock()

        # Create mock user
        user = self.create_mock_user(email, password)
        mock_get_user.return_value = user
        mock_create_token.return_value = "validation_token_123"

        # Test authenticate user
        result = AuthService.authenticate_user(email, password, mock_db)

        # Test token structure validation
        required_fields = ["access_token", "token_type", "user_id", "is_admin", "full_name", "email"]
        for field in required_fields:
            assert field in result, f"Campo '{field}' ausente no resultado"

        assert isinstance(result["access_token"], str)
        assert isinstance(result["token_type"], str)
        assert isinstance(result["user_id"], str)
        assert isinstance(result["is_admin"], bool)
        assert isinstance(result["full_name"], str)
        assert isinstance(result["email"], str)

        # Verify mocks were called
        mock_get_user.assert_called_once_with(email, mock_db)
        user.verify_password.assert_called_once_with(password)

    @patch('services.auth_service.UserService.get_user_by_email')
    @patch('services.auth_service.create_access_token')
    def test_concurrent_authentications(self, mock_create_token, mock_get_user):
        email = "concurrent@test.com"
        password = "Password123!"
        mock_db = Mock()

        # Create mock user
        user = self.create_mock_user(email, password)
        mock_get_user.return_value = user
        mock_create_token.side_effect = [f"concurrent_token_{i}" for i in range(3)]

        # Test concurrent authentications
        results = []
        for i in range(3):
            result = AuthService.authenticate_user(email, password, mock_db)
            results.append(result)

        # Assertions
        assert len(results) == 3

        for i, result in enumerate(results):
            assert result["email"] == email
            assert isinstance(result["access_token"], str)
            assert result["access_token"] == f"concurrent_token_{i}"
            assert result["token_type"] == "bearer"

        # Verify mocks were called correct number of times
        assert mock_get_user.call_count == 3
        assert user.verify_password.call_count == 3

    @patch('services.auth_service.UserService.get_user_by_email')
    def test_authenticate_case_sensitive_email(self, mock_get_user):
        email = "test@example.com"
        password = "Password123!"
        mock_db = Mock()

        # Mock user found only for exact email case
        user = self.create_mock_user(email, password)

        def get_user_side_effect(query_email, db):
            return user if query_email == email else None

        mock_get_user.side_effect = get_user_side_effect

        # Test case sensitive email authentication
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email.upper(), password, mock_db)

        # Assertions
        assert exc_info.value.status_code == 401
        mock_get_user.assert_called_once_with(email.upper(), mock_db)

    @patch('services.auth_service.UserService.get_user_by_email')
    def test_authenticate_empty_credentials(self, mock_get_user):
        mock_db = Mock()
        mock_get_user.return_value = None

        # Test empty email
        with pytest.raises(HTTPException) as exc_info1:
            AuthService.authenticate_user("", "password", mock_db)
        assert exc_info1.value.status_code == 401

        # Test empty password
        with pytest.raises(HTTPException) as exc_info2:
            AuthService.authenticate_user("email@test.com", "", mock_db)
        assert exc_info2.value.status_code == 401

    @patch('services.auth_service.UserService.get_user_by_email')
    @patch('services.auth_service.create_access_token')
    def test_authenticate_special_characters_password(self, mock_create_token, mock_get_user):
        passwords = [
            "P@ssw0rd!#$%",
            "Minha$enh@123",
            "T3st&P@ss*2024"
        ]
        mock_db = Mock()

        # Mock users with special character passwords
        users = []
        for i, password in enumerate(passwords):
            email = f"special{i}@test.com"
            user = self.create_mock_user(email, password)
            users.append(user)

        # Configure mock to return appropriate user based on email
        def get_user_side_effect(email, db):
            for user in users:
                if user.email == email:
                    return user
            return None

        mock_get_user.side_effect = get_user_side_effect
        mock_create_token.return_value = "special_chars_token"

        # Test authenticate with special character passwords
        for i, password in enumerate(passwords):
            email = f"special{i}@test.com"
            user = users[i]

            result = AuthService.authenticate_user(email, password, mock_db)

            assert result["access_token"] == "special_chars_token"
            assert result["user_id"] == str(user.id)
            assert result["email"] == email