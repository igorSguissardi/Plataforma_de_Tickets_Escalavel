"""
Testes unitários para o serviço de registro de usuários.

Este módulo contém testes para validar o funcionamento correto do UserService,
especificamente para operações de criação e registro de usuários, incluindo:
- Validação de dados de entrada
- Hash de senhas
- Verificação de duplicatas de email
- Tratamento de erros e exceções

"""
import pytest
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from fastapi import HTTPException
from pydantic import ValidationError
import uuid
from unittest.mock import Mock, patch, MagicMock

# Path setup
current_dir = Path(__file__).parent
service_dir = current_dir.parent
auth_dir = service_dir.parent
backend_dir = auth_dir.parent

sys.path.insert(0, str(service_dir))
sys.path.insert(0, str(auth_dir))

from services.user_service import UserService
from models.User_model import User
from schemas.User_schema import UserCreate

class TestUserRegistration:
    """
    Classe de testes para funcionalidades de registro de usuários.
    
    Testa cenários de sucesso e falha na criação de usuários,
    incluindo validação de dados, hash de senhas e verificação
    de emails duplicados.
    """

    def create_mock_user(self, user_data):
        """Helper to create a mock user from UserCreate data"""
        user = Mock(spec=User)
        user.id = uuid.uuid4()
        user.email = user_data.email
        user.first_name = user_data.first_name
        user.last_name = user_data.last_name
        user.cpf = getattr(user_data, 'cpf', None)
        user.phone = getattr(user_data, 'phone', None)
        user.birth_date = getattr(user_data, 'birth_date', None)
        user.is_admin = getattr(user_data, 'is_admin', False)
        user.is_active = True
        user.created_at = datetime.now(timezone.utc)
        user.updated_at = datetime.now(timezone.utc)
        user.full_name = f"{user_data.first_name} {user_data.last_name}".strip()
        user.password_hash = "hashed_password"

        # Mock verify_password method
        user.verify_password = Mock(return_value=True)

        return user

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_create_regular_user_success(self, mock_get_by_cpf, mock_get_by_email):
        user_data = UserCreate(
            email="newuser@test.com",
            password="NewUserPass123!",
            first_name="Novo",
            last_name="Usuário"
        )
        mock_db = Mock()

        # Mock no existing user
        mock_get_by_email.return_value = None
        mock_get_by_cpf.return_value = None

        # Mock database operations
        mock_user = self.create_mock_user(user_data)

        with patch.object(mock_db, 'add') as mock_add, \
             patch.object(mock_db, 'commit') as mock_commit, \
             patch.object(mock_db, 'refresh') as mock_refresh, \
             patch('models.User_model.User') as mock_user_class:

            mock_user_class.return_value = mock_user

            # Test create user
            created_user = UserService.create_user(user_data, mock_db)

            # Assertions
            assert created_user.email == "newuser@test.com"
            assert created_user.first_name == "Novo"
            assert created_user.last_name == "Usuário"
            assert created_user.is_admin is False
            assert created_user.is_active is True
            assert created_user.verify_password("NewUserPass123!")

            # Verify mocks were called
            mock_get_by_email.assert_called_once_with("newuser@test.com", mock_db)
            mock_add.assert_called_once()
            mock_commit.assert_called_once()
            mock_refresh.assert_called_once()

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_create_admin_user_success(self, mock_get_by_cpf, mock_get_by_email):
        admin_data = UserCreate(
            email="newadmin@test.com",
            password="AdminPass123!",
            first_name="Novo",
            last_name="Admin",
            is_admin=True
        )
        mock_db = Mock()

        # Mock no existing user
        mock_get_by_email.return_value = None
        mock_get_by_cpf.return_value = None

        # Mock database operations
        mock_user = self.create_mock_user(admin_data)
        mock_user.is_admin = True

        with patch.object(mock_db, 'add') as mock_add, \
             patch.object(mock_db, 'commit') as mock_commit, \
             patch.object(mock_db, 'refresh') as mock_refresh, \
             patch('models.User_model.User') as mock_user_class:

            mock_user_class.return_value = mock_user

            # Test create admin user
            created_admin = UserService.create_user(admin_data, mock_db)

            # Assertions
            assert created_admin.email == "newadmin@test.com"
            assert created_admin.is_admin is True
            assert created_admin.is_active is True

            # Verify mocks were called
            mock_get_by_email.assert_called_once_with("newadmin@test.com", mock_db)
            mock_add.assert_called_once()
            mock_commit.assert_called_once()
            mock_refresh.assert_called_once()

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_create_user_with_all_fields(self, mock_get_by_cpf, mock_get_by_email):
        complete_data = UserCreate(
            email="complete@test.com",
            password="CompletePass123!",
            first_name="Usuário",
            last_name="Completo",
            cpf="12345678901",
            phone="(11) 99999-9999",
            birth_date=date(1985, 5, 15),
            is_admin=False
        )
        mock_db = Mock()

        # Mock no existing user
        mock_get_by_email.return_value = None
        mock_get_by_cpf.return_value = None

        # Mock user with all fields
        mock_user = self.create_mock_user(complete_data)

        with patch.object(mock_db, 'add'), \
             patch.object(mock_db, 'commit'), \
             patch.object(mock_db, 'refresh'), \
             patch('models.User_model.User') as mock_user_class:

            mock_user_class.return_value = mock_user

            # Test create user with all fields
            created_user = UserService.create_user(complete_data, mock_db)

            # Assertions
            assert created_user.cpf == "12345678901"
            assert created_user.phone == "(11) 99999-9999"
            assert created_user.birth_date == date(1985, 5, 15)

            # Verify mocks were called
            mock_get_by_email.assert_called_once_with("complete@test.com", mock_db)
            mock_get_by_cpf.assert_called_once_with("12345678901", mock_db)

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_create_user_minimal_fields(self, mock_get_by_cpf, mock_get_by_email):
        minimal_data = UserCreate(
            email="minimal@test.com",
            password="MinimalPass123!",
            first_name="Usuário",
            last_name="Mínimo"
        )
        mock_db = Mock()

        # Mock no existing user
        mock_get_by_email.return_value = None
        mock_get_by_cpf.return_value = None

        # Mock user with minimal fields
        mock_user = self.create_mock_user(minimal_data)

        with patch.object(mock_db, 'add'), \
             patch.object(mock_db, 'commit'), \
             patch.object(mock_db, 'refresh'), \
             patch('models.User_model.User') as mock_user_class:

            mock_user_class.return_value = mock_user

            # Test create user with minimal fields
            created_user = UserService.create_user(minimal_data, mock_db)

            # Assertions
            assert created_user.cpf is None
            assert created_user.phone is None
            assert created_user.birth_date is None
            assert created_user.is_admin is False

            # Verify mocks were called
            mock_get_by_email.assert_called_once_with("minimal@test.com", mock_db)

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_create_user_duplicate_email(self, mock_get_by_cpf, mock_get_by_email):
        duplicate_user = UserCreate(
            email="duplicate@test.com",
            password="SecondPass123!",
            first_name="Segundo",
            last_name="Usuário"
        )
        mock_db = Mock()

        # Mock existing user with same email
        existing_user = Mock()
        existing_user.email = "duplicate@test.com"
        mock_get_by_email.return_value = existing_user
        mock_get_by_cpf.return_value = None

        # Test create user with duplicate email
        with pytest.raises(HTTPException) as exc_info:
            UserService.create_user(duplicate_user, mock_db)

        # Assertions
        assert exc_info.value.status_code == 400
        assert "Email já cadastrado" in exc_info.value.detail

        # Verify mocks were called
        mock_get_by_email.assert_called_once_with("duplicate@test.com", mock_db)

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_create_user_duplicate_cpf(self, mock_get_by_cpf, mock_get_by_email):
        duplicate_cpf = UserCreate(
            email="second@test.com",
            password="SecondPass123!",
            first_name="Segundo",
            last_name="Usuário",
            cpf="12345678901"
        )
        mock_db = Mock()

        # Mock no existing email but existing CPF
        mock_get_by_email.return_value = None
        existing_user = Mock()
        existing_user.cpf = "12345678901"
        mock_get_by_cpf.return_value = existing_user

        # Test create user with duplicate CPF
        with pytest.raises(HTTPException) as exc_info:
            UserService.create_user(duplicate_cpf, mock_db)

        # Assertions
        assert exc_info.value.status_code == 400
        assert "CPF já cadastrado" in exc_info.value.detail

        # Verify mocks were called
        mock_get_by_email.assert_called_once_with("second@test.com", mock_db)
        mock_get_by_cpf.assert_called_once_with("12345678901", mock_db)

    def test_create_user_invalid_email_formats(self):
        invalid_emails = [
            "invalid",
            "@invalid.com",
            "test@",
            "test.com",
            "",
        ]

        # Test validation errors for invalid email formats
        for invalid_email in invalid_emails:
            with pytest.raises(ValidationError):
                UserCreate(
                    email=invalid_email,
                    password="TestPass123!",
                    first_name="Test",
                    last_name="User"
                )

    def test_create_user_valid_email_formats(self):
        """Test that valid email formats are accepted by Pydantic validation"""
        valid_emails = [
            "test@example.com",
            "user.name@domain.com.br",
            "admin+tag@company.org"
        ]

        # Test that valid emails don't raise ValidationError
        for i, valid_email in enumerate(valid_emails):
            user_data = UserCreate(
                email=valid_email,
                password=f"TestPass{i}123!",
                first_name=f"User{i+1}",
                last_name="Test"
            )
            assert user_data.email == valid_email

    @patch('services.user_service.UserService.get_user_by_email')
    @patch('services.user_service.UserService.get_user_by_cpf')
    def test_password_hashing(self, mock_get_by_cpf, mock_get_by_email):
        user_data = UserCreate(
            email="hashing@test.com",
            password="HashingTest123!",
            first_name="Hash",
            last_name="Test"
        )
        mock_db = Mock()

        # Mock no existing user
        mock_get_by_email.return_value = None
        mock_get_by_cpf.return_value = None

        # Mock user with hashed password
        mock_user = self.create_mock_user(user_data)
        mock_user.password_hash = "$2b$12$hashed_password_example"

        with patch.object(mock_db, 'add'), \
             patch.object(mock_db, 'commit'), \
             patch.object(mock_db, 'refresh'), \
             patch('models.User_model.User') as mock_user_class:

            mock_user_class.return_value = mock_user

            # Test password hashing
            created_user = UserService.create_user(user_data, mock_db)

            # Assertions
            assert created_user.password_hash is not None
            assert created_user.password_hash != "HashingTest123!"
            assert len(created_user.password_hash) > 20
            assert created_user.password_hash.startswith('$2b$')
            assert created_user.verify_password("HashingTest123!")

            # Verify mocks were called
            mock_get_by_email.assert_called_once_with("hashing@test.com", mock_db)