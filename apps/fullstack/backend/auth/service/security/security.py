"""
Funções e dependências de segurança para autenticação, autorização e envio de e-mails no microserviço de autenticação.
Inclui geração e verificação de tokens JWT, controle de acesso, e envio de e-mail para redefinição de senha.
"""
# security.py
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from models.User_model import User 
from db import get_db
from config import settings
import os
from email.mime.text import MIMEText
import smtplib

# Configurações usando o sistema centralizado
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Gera um token JWT de acesso para autenticação do usuário.
    Args:
        data (dict): Dados a serem codificados no token.
        expires_delta (Optional[timedelta]): Tempo de expiração do token.
    Returns:
        str: Token JWT gerado.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    """
    Obtém o usuário atual autenticado a partir do token JWT.
    Args:
        db (Session): Sessão do banco de dados.
        token (str): Token JWT de autenticação.
    Raises:
        HTTPException: Se as credenciais forem inválidas ou o usuário não existir.
    Returns:
        User: Instância do usuário autenticado.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciais inválidas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        user_id: str = payload.get("user_id")
        if email is None or user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(User).filter(User.email == email).first()
    if user is None or str(user.id) != user_id or not user.is_active:
        raise credentials_exception
    return user

# Funções de verificação de permissão
def require_admin():
    """
    Dependência para garantir que o usuário autenticado é administrador.
    Raises:
        HTTPException: Se o usuário não for administrador.
    Returns:
        User: Usuário autenticado e autorizado.
    """
    def admin_checker(current_user: User = Depends(get_current_user)):
        if not current_user.is_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Acesso restrito a administradores"
            )
        return current_user
    return admin_checker

def require_active_user():
    """
    Dependência para garantir que o usuário está ativo.
    Raises:
        HTTPException: Se o usuário estiver inativo.
    Returns:
        User: Usuário autenticado e ativo.
    """
    def active_checker(current_user: User = Depends(get_current_user)):
        if not current_user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Conta inativa"
            )
        return current_user
    return active_checker

def get_password_reset_token(email: str, expires_delta: timedelta = None):
    """
    Gera token JWT para redefinição de senha.
    Args:
        email (str): E-mail do usuário.
        expires_delta (timedelta): Tempo de expiração do token.
    Returns:
        str: Token JWT para redefinição de senha.
    """
    if not expires_delta:
        expires_delta = timedelta(hours=settings.PASSWORD_RESET_TOKEN_EXPIRE_HOURS)
    
    to_encode = {
        "sub": email,
        "reset": True,  # Identifica o propósito do token
        "exp": datetime.utcnow() + expires_delta
    }
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def verify_password_reset_token(token: str):
    """
    Verifica e retorna o e-mail do token de redefinição de senha.
    Args:
        token (str): Token JWT recebido.
    Returns:
        Optional[str]: E-mail extraído do token ou None se inválido.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("reset") is not True:
            return None
        email: str = payload.get("sub")
        if email is None:
            return None
        return email
    except JWTError:
        return None

def send_password_reset_email(email: str, token: str):
    """
    Envia e-mail de redefinição de senha para o usuário.
    Args:
        email (str): E-mail do destinatário.
        token (str): Token JWT de redefinição de senha.
    """
    if not settings.EMAIL_FROM or not settings.EMAIL_PASSWORD:
        print(f"⚠️  Email não configurado. Token de reset para {email}: {token}")
        return
    
    reset_link = f"{settings.FRONTEND_URL}/redefinir-senha?token={token}"
    
    message = f"""
    Olá,

    Você solicitou a redefinição de senha no {settings.APP_NAME}. 
    Clique no link abaixo para prosseguir:

    {reset_link}

    Este link expira em {settings.PASSWORD_RESET_TOKEN_EXPIRE_HOURS} hora(s).

    Caso não tenha solicitado, ignore este email.
    
    Atenciosamente,
    Equipe {settings.APP_NAME}
    """
    
    try:
        # Configurações de email usando as configurações centralizadas
        msg = MIMEText(message)
        msg["Subject"] = f"Redefinição de Senha - {settings.APP_NAME}"
        msg["From"] = settings.EMAIL_FROM
        msg["To"] = email

        # Conexão com servidor SMTP
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            if settings.SMTP_USE_TLS:
                server.starttls()
            server.login(settings.EMAIL_FROM, settings.EMAIL_PASSWORD)
            server.sendmail(settings.EMAIL_FROM, email, msg.as_string())
        
        print(f"✅ Email de reset enviado para: {email}")
        
    except Exception as e:
        print(f"❌ Erro ao enviar email para {email}: {e}")
        # Em desenvolvimento, mostra o token no console
        if settings.is_development():
            print(f"🔗 Token de reset (DEV): {token}")

# Dependências específicas (úteis para injeção em endpoints)
get_current_admin = require_admin()
get_current_active_user = require_active_user()