import pytest
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from fastapi import HTTPException
from pydantic import ValidationError
import uuid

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
from db.base import Base

class TestUserRegistration:
    TEST_DATABASE_URL = "postgresql://postgres:password@localhost:5432/postgres"

    @pytest.fixture(scope="class")
    def db_engine(self):
        try:
            engine = create_engine(
                self.TEST_DATABASE_URL,
                echo=False,
                pool_pre_ping=True
            )

            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))

            yield engine

        finally:
            try:
                with engine.connect() as conn:
                    conn.execute(text("DROP TABLE IF EXISTS user_addresses CASCADE"))
                    conn.execute(text("DROP TABLE IF EXISTS users CASCADE"))
                    conn.commit()
                engine.dispose()
            except Exception as e:
                print(f"Cleanup error: {e}")

    @pytest.fixture
    def db_session(self, db_engine):
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
        session = SessionLocal()
        try:
            yield session
        finally:
            session.rollback()
            session.close()

    @pytest.fixture(autouse=True)
    def cleanup_data(self, db_session):
        yield
        try:
            db_session.execute(text("DELETE FROM user_addresses"))
            db_session.execute(text("DELETE FROM users"))
            db_session.commit()
        except Exception as e:
            db_session.rollback()

    def test_create_regular_user_success(self, db_session):
        user_data = UserCreate(
            email="newuser@test.com",
            password="NewUserPass123!",
            first_name="Novo",
            last_name="Usuário"
        )

        created_user = UserService.create_user(user_data, db_session)

        assert created_user.email == "newuser@test.com"
        assert created_user.first_name == "Novo"
        assert created_user.last_name == "Usuário"
        assert created_user.is_admin is False
        assert created_user.is_active is True
        assert created_user.verify_password("NewUserPass123!")

    def test_create_admin_user_success(self, db_session):
        admin_data = UserCreate(
            email="newadmin@test.com",
            password="AdminPass123!",
            first_name="Novo",
            last_name="Admin",
            is_admin=True
        )

        created_admin = UserService.create_user(admin_data, db_session)

        assert created_admin.email == "newadmin@test.com"
        assert created_admin.is_admin is True
        assert created_admin.is_active is True

    def test_create_user_with_all_fields(self, db_session):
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

        created_user = UserService.create_user(complete_data, db_session)

        assert created_user.cpf == "12345678901"
        assert created_user.phone == "(11) 99999-9999"
        assert created_user.birth_date == date(1985, 5, 15)

    def test_create_user_minimal_fields(self, db_session):
        minimal_data = UserCreate(
            email="minimal@test.com",
            password="MinimalPass123!",
            first_name="Usuário",
            last_name="Mínimo"
        )

        created_user = UserService.create_user(minimal_data, db_session)

        assert created_user.cpf is None
        assert created_user.phone is None
        assert created_user.birth_date is None
        assert created_user.is_admin is False

    def test_create_user_duplicate_email(self, db_session):
        # Create first user
        first_user = UserCreate(
            email="duplicate@test.com",
            password="FirstPass123!",
            first_name="Primeiro",
            last_name="Usuário"
        )

        UserService.create_user(first_user, db_session)

        # Try to create second user with same email
        duplicate_user = UserCreate(
            email="duplicate@test.com",
            password="SecondPass123!",
            first_name="Segundo",
            last_name="Usuário"
        )

        with pytest.raises(HTTPException) as exc_info:
            UserService.create_user(duplicate_user, db_session)

        assert exc_info.value.status_code == 400
        assert "Email já cadastrado" in exc_info.value.detail

    def test_create_user_duplicate_cpf(self, db_session):
        # Create first user
        first_user = UserCreate(
            email="first@test.com",
            password="FirstPass123!",
            first_name="Primeiro",
            last_name="Usuário",
            cpf="12345678901"
        )

        UserService.create_user(first_user, db_session)

        # Try to create second user with same CPF
        duplicate_cpf = UserCreate(
            email="second@test.com",
            password="SecondPass123!",
            first_name="Segundo",
            last_name="Usuário",
            cpf="12345678901"
        )

        with pytest.raises(HTTPException) as exc_info:
            UserService.create_user(duplicate_cpf, db_session)

        assert exc_info.value.status_code == 400
        assert "CPF já cadastrado" in exc_info.value.detail

    def test_create_user_invalid_email_formats(self, db_session):
        invalid_emails = [
            "invalid",
            "@invalid.com",
            "test@",
            "test.com",
            "",
        ]

        for invalid_email in invalid_emails:
            with pytest.raises(ValidationError):
                UserCreate(
                    email=invalid_email,
                    password="TestPass123!",
                    first_name="Test",
                    last_name="User"
                )

    def test_create_user_valid_email_formats(self, db_session):
        valid_emails = [
            "test@example.com",
            "user.name@domain.com.br",
            "admin+tag@company.org"
        ]

        for i, valid_email in enumerate(valid_emails):
            user_data = UserCreate(
                email=valid_email,
                password=f"TestPass{i}123!",
                first_name=f"User{i+1}",
                last_name="Test"
            )

            created_user = UserService.create_user(user_data, db_session)
            assert created_user.email == valid_email

    def test_password_hashing(self, db_session):
        user_data = UserCreate(
            email="hashing@test.com",
            password="HashingTest123!",
            first_name="Hash",
            last_name="Test"
        )

        created_user = UserService.create_user(user_data, db_session)

        assert created_user.password_hash is not None
        assert created_user.password_hash != "HashingTest123!"
        assert len(created_user.password_hash) > 50
        assert created_user.password_hash.startswith('$2b$')
        assert created_user.verify_password("HashingTest123!")

    def test_create_user_name_variations(self, db_session):
        name_variations = [
            {"first_name": "José", "last_name": "Silva"},
            {"first_name": "Ana", "last_name": "de Souza"},
            {"first_name": "João", "last_name": "da Silva Santos"},
            {"first_name": "Maria", "last_name": ""},
            {"first_name": "Carlos Eduardo", "last_name": "Pereira"},
        ]

        for i, names in enumerate(name_variations):
            user_data = UserCreate(
                email=f"names{i}@test.com",
                password=f"NamePass{i}123!",
                **names
            )

            created_user = UserService.create_user(user_data, db_session)

            assert created_user.first_name == names['first_name']
            assert created_user.last_name == names['last_name']

            expected_full_name = f"{names['first_name']} {names['last_name']}".strip()
            assert created_user.full_name == expected_full_name

    def test_create_user_birth_date_variations(self, db_session):
        birth_dates = [
            date(1980, 1, 1),
            date(1995, 12, 31),
            date(2000, 6, 15),
            None
        ]

        for i, birth_date in enumerate(birth_dates):
            user_data = UserCreate(
                email=f"birthdate{i}@test.com",
                password=f"BirthPass{i}123!",
                first_name=f"Birth{i}",
                last_name="Test",
                birth_date=birth_date
            )

            created_user = UserService.create_user(user_data, db_session)
            assert created_user.birth_date == birth_date

    def test_create_user_default_states(self, db_session):
        user_data = UserCreate(
            email="defaults@test.com",
            password="DefaultPass123!",
            first_name="Default",
            last_name="User"
        )

        created_user = UserService.create_user(user_data, db_session)

        assert created_user.is_active is True
        assert created_user.is_admin is False
        assert created_user.created_at is not None
        assert created_user.updated_at is not None

    def test_create_batch_users(self, db_session):
        batch_size = 10
        created_users = []

        for i in range(batch_size):
            user_data = UserCreate(
                email=f"batch{i}@test.com",
                password=f"BatchPass{i}123!",
                first_name=f"Batch{i}",
                last_name="User"
            )

            created_user = UserService.create_user(user_data, db_session)
            created_users.append(created_user)

        assert len(created_users) == batch_size

        emails = [user.email for user in created_users]
        assert len(set(emails)) == batch_size  # All unique

    def test_user_data_persistence(self, db_session):
        user_data = UserCreate(
            email="persistence@test.com",
            password="PersistPass123!",
            first_name="Persist",
            last_name="Test",
            cpf="98765432100",
            phone="(11) 88888-8888",
            birth_date=date(1992, 8, 20)
        )

        created_user = UserService.create_user(user_data, db_session)
        user_id = created_user.id

        # Retrieve user again
        retrieved_user = UserService.get_user_by_id(str(user_id), db_session)

        assert retrieved_user.id == user_id
        assert retrieved_user.email == "persistence@test.com"
        assert retrieved_user.cpf == "98765432100"
        assert retrieved_user.phone == "(11) 88888-8888"
        assert retrieved_user.birth_date == date(1992, 8, 20)
        assert retrieved_user.verify_password("PersistPass123!")

    def test_user_id_generation(self, db_session):
        batch_size = 5
        created_user_ids = []

        for i in range(batch_size):
            user_data = UserCreate(
                email=f"uuid{i}@test.com",
                password=f"UuidPass{i}123!",
                first_name=f"Uuid{i}",
                last_name="Test"
            )

            created_user = UserService.create_user(user_data, db_session)
            created_user_ids.append(created_user.id)

        assert len(created_user_ids) == batch_size
        assert len(set(created_user_ids)) == batch_size  # All unique

        for user_id in created_user_ids:
            assert isinstance(user_id, uuid.UUID)