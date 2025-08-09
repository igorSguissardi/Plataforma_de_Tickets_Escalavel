from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date
import uuid

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    cpf: Optional[str] = None
    phone: Optional[str] = None
    birth_date: Optional[date] = None
    is_admin: Optional[bool] = False

class UserResponse(BaseModel):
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