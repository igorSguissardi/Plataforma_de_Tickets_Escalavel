"""
Serviço para regras de negócio relacionadas à autenticação
"""

from datetime import timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException, status, BackgroundTasks
from security.security import (
    create_access_token,
    send_password_reset_email,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    get_password_reset_token,
    verify_password_reset_token
)
from services.user_service import UserService
from schemas.Password_schema import PasswordResetRequest, PasswordReset


class AuthService:
    """Serviço para operações de autenticação"""
    
    @staticmethod
    def authenticate_user(email: str, password: str, db: Session) -> dict:
        """
        Autentica um usuário e gera token de acesso
        
        Args:
            email: Email do usuário
            password: Senha do usuário
            db: Sessão do banco de dados
            
        Returns:
            dict: Dados do token e informações do usuário
            
        Raises:
            HTTPException: Se credenciais inválidas ou conta inativa
        """
        # Busca o usuário pelo email
        user = UserService.get_user_by_email(email, db)
        
        # Verifica credenciais e se está ativo
        if not UserService.validate_user_credentials(user, password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email, senha incorretos ou conta inativa",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Gera o token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email, "user_id": str(user.id)},
            expires_delta=access_token_expires
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": str(user.id),
            "is_admin": user.is_admin,
            "full_name": user.full_name,
            "email": user.email
        }
    
    @staticmethod
    def request_password_reset(
        request: PasswordResetRequest, 
        background_tasks: BackgroundTasks, 
        db: Session
    ) -> dict:
        """
        Inicia o processo de redefinição de senha
        
        Args:
            request: Dados da solicitação de reset
            background_tasks: Tarefas em background do FastAPI
            db: Sessão do banco de dados
            
        Returns:
            dict: Mensagem de confirmação
            
        Raises:
            HTTPException: Se usuário não for encontrado
        """
        user = UserService.get_user_by_email(request.email, db)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuário não encontrado"
            )

        # Gera token de redefinição
        reset_token = get_password_reset_token(email=user.email)
        
        # Envia email em background
        background_tasks.add_task(
            send_password_reset_email,
            user.email,
            reset_token
        )

        return {"message": "Instruções de redefinição enviadas para o email"}
    
    @staticmethod
    def reset_password(reset_data: PasswordReset, db: Session) -> dict:
        """
        Finaliza a redefinição de senha com token válido
        
        Args:
            reset_data: Dados do reset (token e nova senha)
            db: Sessão do banco de dados
            
        Returns:
            dict: Mensagem de confirmação
            
        Raises:
            HTTPException: Se token inválido ou usuário não encontrado
        """
        email = verify_password_reset_token(reset_data.token)
        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token inválido ou expirado"
            )

        user = UserService.get_user_by_email(email, db)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuário não encontrado"
            )

        # Atualiza a senha
        UserService.update_user_password(user, reset_data.new_password, db)

        return {"message": "Senha redefinida com sucesso"}
