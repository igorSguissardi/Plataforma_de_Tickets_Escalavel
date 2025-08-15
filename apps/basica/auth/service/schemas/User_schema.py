"""
Schemas Pydantic para operações de usuário e endereço no sistema de autenticação.
Define modelos para criação, resposta e manipulação de dados via API.
"""

from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date
import uuid

class UserCreate(BaseModel):
    """
    Schema para criação de usuário.
    Attributes:
        email (EmailStr): E-mail do usuário.
        password (str): Senha do usuário.
        first_name (str): Primeiro nome.
        last_name (str): Sobrenome.
        cpf (Optional[str]): CPF do usuário.
        phone (Optional[str]): Telefone do usuário.
        birth_date (Optional[date]): Data de nascimento.
        is_admin (Optional[bool]): Indica se o usuário é administrador.
    """
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    cpf: Optional[str] = None
    phone: Optional[str] = None
    birth_date: Optional[date] = None
    is_admin: Optional[bool] = False

class UserResponse(BaseModel):
    """
    Schema de resposta para dados de usuário.
    Attributes:
        id (uuid.UUID): ID do usuário.
        email (str): E-mail do usuário.
        first_name (str): Primeiro nome.
        last_name (str): Sobrenome.
        cpf (Optional[str]): CPF do usuário.
        phone (Optional[str]): Telefone do usuário.
        birth_date (Optional[date]): Data de nascimento.
        is_active (bool): Indica se o usuário está ativo.
        is_admin (bool): Indica se o usuário é administrador.
    """
    id: uuid.UUID
    email: str
    first_name: str
    last_name: str
    cpf: Optional[str]
    phone: Optional[str]
    birth_date: Optional[date]
    is_active: bool
    is_admin: bool
    
    class Config:
        from_attributes = True

class AddressCreate(BaseModel):
    """
    Schema para criação de endereço de usuário.
    Attributes:
        is_default (Optional[bool]): Indica se é endereço padrão.
        street_address (str): Logradouro.
        number (Optional[str]): Número.
        complement (Optional[str]): Complemento.
        neighborhood (str): Bairro.
        city (str): Cidade.
        state (str): Estado.
        zip_code (str): CEP.
        country (Optional[str]): País.
    """
    is_default: Optional[bool] = False
    street_address: str
    number: Optional[str] = None
    complement: Optional[str] = None
    neighborhood: str
    city: str
    state: str
    zip_code: str
    country: Optional[str] = 'BR'

class AddressResponse(BaseModel):
    """
    Schema de resposta para dados de endereço de usuário.
    Attributes:
        id (uuid.UUID): ID do endereço.
        user_id (uuid.UUID): ID do usuário.
        is_default (bool): Indica se é endereço padrão.
        street_address (str): Logradouro.
        number (Optional[str]): Número.
        complement (Optional[str]): Complemento.
        neighborhood (str): Bairro.
        city (str): Cidade.
        state (str): Estado.
        zip_code (str): CEP.
        country (str): País.
    """
    id: uuid.UUID
    user_id: uuid.UUID
    is_default: bool
    street_address: str
    number: Optional[str]
    complement: Optional[str]
    neighborhood: str
    city: str
    state: str
    zip_code: str
    country: str
    
    class Config:
        from_attributes = True