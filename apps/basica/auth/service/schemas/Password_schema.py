"""
Schemas para operações de redefinição de senha.
Utiliza Pydantic para validação dos dados recebidos via API.
"""

from pydantic import BaseModel, EmailStr

class PasswordResetRequest(BaseModel):
    """
    Schema para solicitação de redefinição de senha.

    Attributes:
        email (EmailStr): E-mail do usuário que solicita a redefinição.
    """

    email: EmailStr

class PasswordReset(BaseModel):
    """
    Schema para redefinição de senha.

    Attributes:
        token (str): Token de validação enviado ao usuário.
        new_password (str): Nova senha definida pelo usuário.
    """

    token: str
    new_password: str
