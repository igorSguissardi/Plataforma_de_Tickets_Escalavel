"""
Modelos de dados para usuários e endereços do sistema de autenticação.
Utiliza SQLAlchemy para mapeamento ORM e Passlib para hash de senhas.
"""
from sqlalchemy import String, Boolean, Date, TIMESTAMP, ForeignKey
from sqlalchemy.orm import mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from db.base import Base  # Importação direta da Base
from passlib.context import CryptContext
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class User(Base):
    """
    Modelo ORM para usuários do sistema.
    Representa informações pessoais, credenciais e configurações da conta.
    """
    __tablename__ = "users"

    id = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = mapped_column(String(100), unique=True, nullable=False)
    password_hash = mapped_column(String(255), nullable=False)
    
    # Dados pessoais
    first_name = mapped_column(String(100), nullable=False)
    last_name = mapped_column(String(100), nullable=False)
    cpf = mapped_column(String(14), unique=True, nullable=True)
    phone = mapped_column(String(20), nullable=True)
    birth_date = mapped_column(Date, nullable=True)
    
    # Configurações da conta
    is_active = mapped_column(Boolean, default=True)
    is_admin = mapped_column(Boolean, default=False)
    
    # Metadados
    created_at = mapped_column(TIMESTAMP(timezone=True), server_default='CURRENT_TIMESTAMP')
    updated_at = mapped_column(TIMESTAMP(timezone=True), server_default='CURRENT_TIMESTAMP')

    # Relacionamento com endereços
    addresses = relationship("UserAddress", back_populates="user", cascade="all, delete-orphan")

    def __init__(self, **kwargs):
        """
        Inicializa um usuário, realizando o hash da senha fornecida.
        Aceita 'senha', 'password' ou 'password_hash' nos kwargs.
        Também trata 'name' para separar em first_name e last_name.
        Raises:
            ValueError: Se não for fornecida senha ou hash.
        """
        # Trata password tanto como 'senha' (compatibilidade) quanto 'password'
        if 'senha' in kwargs:
            password_plain = kwargs.pop('senha')
            self.password_hash = pwd_context.hash(password_plain)
        elif 'password' in kwargs:
            password_plain = kwargs.pop('password')
            self.password_hash = pwd_context.hash(password_plain)
        elif 'password_hash' not in kwargs:
            raise ValueError("Password é obrigatório")
            
        # Trata name como first_name se não houver first_name
        if 'name' in kwargs and 'first_name' not in kwargs:
            name_parts = kwargs.pop('name').split(' ', 1)
            kwargs['first_name'] = name_parts[0]
            kwargs['last_name'] = name_parts[1] if len(name_parts) > 1 else ''
        
        super().__init__(**kwargs)

    def verify_password(self, password_plain):
        """
        Verifica se a senha fornecida corresponde ao hash armazenado.
        Args:
            password_plain (str): Senha em texto puro.
        Returns:
            bool: True se a senha for válida, False caso contrário.
        """
        return pwd_context.verify(password_plain, self.password_hash)
    
    @property
    def full_name(self):
        """
        Retorna o nome completo do usuário.
        Returns:
            str: Nome completo (first_name + last_name).
        """
        return f"{self.first_name} {self.last_name}".strip()


class UserAddress(Base):
    """
    Modelo ORM para endereços de usuários.
    Relaciona cada endereço a um usuário e armazena dados completos do endereço.
    """
    __tablename__ = "user_addresses"

    id = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    is_default = mapped_column(Boolean, default=False)
    
    # Dados do endereço
    street_address = mapped_column(String(255), nullable=False)
    number = mapped_column(String(10), nullable=True)
    complement = mapped_column(String(100), nullable=True)
    neighborhood = mapped_column(String(100), nullable=False)
    city = mapped_column(String(100), nullable=False)
    state = mapped_column(String(2), nullable=False)
    zip_code = mapped_column(String(10), nullable=False)
    country = mapped_column(String(2), default='BR')
    
    # Metadados
    created_at = mapped_column(TIMESTAMP(timezone=True), server_default='CURRENT_TIMESTAMP')
    updated_at = mapped_column(TIMESTAMP(timezone=True), server_default='CURRENT_TIMESTAMP')

    # Relacionamento com usuário
    user = relationship("User", back_populates="addresses")
