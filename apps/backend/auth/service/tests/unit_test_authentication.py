import pytest
import sys
from datetime import datetime, timezone
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from fastapi import HTTPException
import uuid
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
from db.base import Base

class TestAuthentication:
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

    def create_test_user(self, db_session, email, password, first_name="Test", last_name="User", is_admin=False, is_active=True):
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        password_hash = pwd_context.hash(password)
        user_id = uuid.uuid4()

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
        return db_session.query(User).filter(User.id == user_id).first()

    def test_authenticate_regular_user_success(self, db_session):
        email = "regular@test.com"
        password = "RegularPass123!"

        user = self.create_test_user(db_session, email, password, "João", "Silva")

        result = AuthService.authenticate_user(email, password, db_session)

        assert result is not None
        assert result["access_token"] is not None
        assert result["token_type"] == "bearer"
        assert result["user_id"] == str(user.id)
        assert result["is_admin"] is False
        assert result["email"] == email
        assert len(result["access_token"]) > 50

    def test_authenticate_admin_user_success(self, db_session):
        email = "admin@test.com"
        password = "AdminPass123!"

        user = self.create_test_user(db_session, email, password, "Maria", "Admin", is_admin=True)

        result = AuthService.authenticate_user(email, password, db_session)

        assert result["user_id"] == str(user.id)
        assert result["is_admin"] is True
        assert result["email"] == email

    def test_authenticate_wrong_password(self, db_session):
        email = "user@test.com"
        self.create_test_user(db_session, email, "CorrectPass123!")

        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, "WrongPassword!", db_session)

        assert exc_info.value.status_code == 401
        assert "Email, senha incorretos ou conta inativa" in exc_info.value.detail

    def test_authenticate_user_not_found(self, db_session):
        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user("inexistente@test.com", "Password123!", db_session)

        assert exc_info.value.status_code == 401

    def test_authenticate_inactive_user(self, db_session):
        email = "inactive@test.com"
        password = "Password123!"

        self.create_test_user(db_session, email, password, is_active=False)

        with pytest.raises(HTTPException) as exc_info:
            AuthService.authenticate_user(email, password, db_session)

        assert exc_info.value.status_code == 401

    def test_authenticate_multiple_users(self, db_session):
        users_data = [
            ("user1@test.com", "Pass123!", "Usuário", "Um", False),
            ("user2@test.com", "Pass456!", "Usuário", "Dois", False),
            ("admin@test.com", "AdminPass!", "Admin", "User", True),
        ]

        created_users = []
        for email, password, first_name, last_name, is_admin in users_data:
            user = self.create_test_user(db_session, email, password, first_name, last_name, is_admin)
            created_users.append((user, password))

        for user, password in created_users:
            result = AuthService.authenticate_user(user.email, password, db_session)
            assert result["user_id"] == str(user.id)
            assert result["is_admin"] == user.is_admin
            assert result["email"] == user.email

    def test_token_structure_validation(self, db_session):
        email = "token@test.com"
        password = "Password123!"

        user = self.create_test_user(db_session, email, password)
        result = AuthService.authenticate_user(email, password, db_session)

        required_fields = ["access_token", "token_type", "user_id", "is_admin", "full_name", "email"]
        for field in required_fields:
            assert field in result, f"Campo '{field}' ausente no resultado"

        assert isinstance(result["access_token"], str)
        assert isinstance(result["token_type"], str)
        assert isinstance(result["user_id"], str)
        assert isinstance(result["is_admin"], bool)
        assert isinstance(result["full_name"], str)
        assert isinstance(result["email"], str)

    def test_concurrent_authentications(self, db_session):
        email = "concurrent@test.com"
        password = "Password123!"

        self.create_test_user(db_session, email, password)

        results = []
        for i in range(3):
            result = AuthService.authenticate_user(email, password, db_session)
            results.append(result)

        assert len(results) == 3

        for i, result in enumerate(results):
            assert result["email"] == email
            assert isinstance(result["access_token"], str)
            assert len(result["access_token"]) > 50
            assert result["token_type"] == "bearer"

    def test_authenticate_case_sensitive_email(self, db_session):
        email = "test@example.com"
        password = "Password123!"

        self.create_test_user(db_session, email, password)

        with pytest.raises(HTTPException):
            AuthService.authenticate_user(email.upper(), password, db_session)

    def test_authenticate_empty_credentials(self, db_session):
        with pytest.raises(HTTPException):
            AuthService.authenticate_user("", "password", db_session)

        with pytest.raises(HTTPException):
            AuthService.authenticate_user("email@test.com", "", db_session)

    def test_authenticate_special_characters_password(self, db_session):
        passwords = [
            "P@ssw0rd!#$%",
            "Minha$enh@123",
            "T3st&P@ss*2024"
        ]

        for i, password in enumerate(passwords):
            email = f"special{i}@test.com"
            user = self.create_test_user(db_session, email, password)

            result = AuthService.authenticate_user(email, password, db_session)

            assert result["access_token"] is not None
            assert result["user_id"] == str(user.id)