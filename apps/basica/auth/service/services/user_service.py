"""
Serviço para regras de negócio relacionadas aos usuários
"""

from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from models.User_model import User, pwd_context
from schemas.User_schema import UserCreate, UserResponse


class UserService:
    """Serviço para operações relacionadas aos usuários"""
    
    @staticmethod
    def create_user(user_data: UserCreate, db: Session) -> User:
        """
        Cria um novo usuário no sistema
        
        Args:
            user_data: Dados do usuário a ser criado
            db: Sessão do banco de dados
            
        Returns:
            User: Usuário criado
            
        Raises:
            HTTPException: Se email ou CPF já existir
        """
        # Verifica se o email já está cadastrado
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email já cadastrado"
            )

        # Verifica se o CPF já está cadastrado (se fornecido)
        if user_data.cpf:
            existing_cpf = db.query(User).filter(User.cpf == user_data.cpf).first()
            if existing_cpf:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="CPF já cadastrado"
                )

        # Cria o usuário
        new_user = User(
            email=user_data.email,
            password=user_data.password,  # Será hasheado no __init__
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            cpf=user_data.cpf,
            phone=user_data.phone,
            birth_date=user_data.birth_date,
            is_admin=user_data.is_admin
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user
    
    @staticmethod
    def get_user_by_id(user_id: str, db: Session) -> User:
        """
        Busca um usuário pelo ID
        
        Args:
            user_id: ID do usuário
            db: Sessão do banco de dados
            
        Returns:
            User: Usuário encontrado
            
        Raises:
            HTTPException: Se usuário não for encontrado
        """
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuário não encontrado"
            )
        
        return user
    
    @staticmethod
    def get_user_by_email(email: str, db: Session) -> Optional[User]:
        """
        Busca um usuário pelo email
        
        Args:
            email: Email do usuário
            db: Sessão do banco de dados
            
        Returns:
            User: Usuário encontrado ou None
        """
        return db.query(User).filter(User.email == email).first()
    
    @staticmethod
    def list_all_users(db: Session) -> list[User]:
        """
        Lista todos os usuários do sistema
        
        Args:
            db: Sessão do banco de dados
            
        Returns:
            list[User]: Lista de usuários
        """
        return db.query(User).all()
    
    @staticmethod
    def update_user_password(user: User, new_password: str, db: Session) -> None:
        """
        Atualiza a senha de um usuário
        
        Args:
            user: Usuário a ter a senha atualizada
            new_password: Nova senha em texto plano
            db: Sessão do banco de dados
        """
        hashed_password = pwd_context.hash(new_password)
        user.password_hash = hashed_password
        db.commit()
    
    @staticmethod
    def is_user_active(user: User) -> bool:
        """
        Verifica se um usuário está ativo
        
        Args:
            user: Usuário a ser verificado
            
        Returns:
            bool: True se ativo, False caso contrário
        """
        return user.is_active
    
    @staticmethod
    def validate_user_credentials(user: User, password: str) -> bool:
        """
        Valida as credenciais de um usuário
        
        Args:
            user: Usuário a ser validado
            password: Senha em texto plano
            
        Returns:
            bool: True se válidas, False caso contrário
        """
        return (user is not None and 
                user.verify_password(password) and 
                UserService.is_user_active(user))
