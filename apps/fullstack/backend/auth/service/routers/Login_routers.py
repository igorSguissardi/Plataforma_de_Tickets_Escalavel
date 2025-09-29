"""
Rotas de autenticação e gerenciamento de usuários para o microserviço de autenticação.
Utiliza FastAPI para definição dos endpoints REST relacionados a login, registro, redefinição de senha e endereços.
"""

from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from pydantic import BaseModel
from schemas.Password_schema import PasswordReset, PasswordResetRequest
from schemas.User_schema import UserCreate, UserResponse, AddressCreate, AddressResponse
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from security.security import get_db, get_current_user
from services.user_service import UserService
from services.auth_service import AuthService
from services.address_service import AddressService

router = APIRouter(tags=["Autenticação"])


# ----------------------------
# Endpoints
# ----------------------------

@router.post("/registrar", status_code=status.HTTP_201_CREATED, response_model=dict)
async def registrar_usuario(
    user_data: UserCreate, 
    db: Session = Depends(get_db)
):
    """
    Registra um novo usuário no sistema.
    Args:
        user_data (UserCreate): Dados do usuário a ser criado.
        db (Session): Sessão do banco de dados.
    Returns:
        dict: Mensagem de sucesso e ID do usuário criado.
    """
    new_user = UserService.create_user(user_data, db)
    
    return {
        "message": "Usuário criado com sucesso",
        "user_id": str(new_user.id)
    }

@router.post("/token")
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    Autentica usuário e retorna token de acesso.
    Args:
        form_data (OAuth2PasswordRequestForm): Dados de login.
        db (Session): Sessão do banco de dados.
    Returns:
        dict: Token de acesso e informações do usuário autenticado.
    """
    return AuthService.authenticate_user(form_data.username, form_data.password, db)

@router.get("/usuarios", response_model=list[UserResponse])
async def listar_usuarios(db: Session = Depends(get_db)):
    """
    Lista todos os usuários do sistema.
    Args:
        db (Session): Sessão do banco de dados.
    Returns:
        list[UserResponse]: Lista de usuários cadastrados.
    """
    return UserService.list_all_users(db)


@router.post("/solicitar-redefinicao-senha")
async def solicitar_redefinicao_senha(
    request: PasswordResetRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Inicia o processo de redefinição de senha.
    Args:
        request (PasswordResetRequest): Dados para solicitação de redefinição.
        background_tasks (BackgroundTasks): Tarefas em segundo plano.
        db (Session): Sessão do banco de dados.
    Returns:
        dict: Mensagem de confirmação do envio do e-mail de redefinição.
    """
    return AuthService.request_password_reset(request, background_tasks, db)

@router.post("/redefinir-senha")
async def redefinir_senha(
    reset_data: PasswordReset,
    db: Session = Depends(get_db)
):
    """
    Finaliza a redefinição de senha com token válido.
    Args:
        reset_data (PasswordReset): Dados para redefinição de senha.
        db (Session): Sessão do banco de dados.
    Returns:
        dict: Mensagem de sucesso ou erro.
    """
    return AuthService.reset_password(reset_data, db)

@router.get("/usuarios/{user_id}", response_model=UserResponse)
async def get_user_by_id(user_id: str, db: Session = Depends(get_db)):
    """
    Obtém um usuário pelo ID.
    Args:
        user_id (str): ID do usuário.
        db (Session): Sessão do banco de dados.
    Returns:
        UserResponse: Dados do usuário encontrado.
    """
    return UserService.get_user_by_id(user_id, db)

@router.post("/usuarios/{user_id}/enderecos", response_model=AddressResponse)
async def criar_endereco(
    user_id: str,
    address_data: AddressCreate,
    db: Session = Depends(get_db)
):
    """
    Adiciona um novo endereço para o usuário.
    Args:
        user_id (str): ID do usuário.
        address_data (AddressCreate): Dados do endereço.
        db (Session): Sessão do banco de dados.
    Returns:
        AddressResponse: Endereço criado.
    """
    return AddressService.create_address(user_id, address_data, db)

@router.get("/usuarios/{user_id}/enderecos", response_model=list[AddressResponse])
async def listar_enderecos_usuario(
    user_id: str,
    db: Session = Depends(get_db)
):
    """
    Lista todos os endereços de um usuário.
    Args:
        user_id (str): ID do usuário.
        db (Session): Sessão do banco de dados.
    Returns:
        list[AddressResponse]: Lista de endereços do usuário.
    """
    return AddressService.list_user_addresses(user_id, db)

@router.get("/usuarios/me", response_model=UserResponse)
async def get_current_user_profile(current_user = Depends(get_current_user)):
    """
    Obtém o perfil do usuário autenticado.
    Args:
        current_user: Dependência que obtém o usuário atual.
    Returns:
        UserResponse: Dados do usuário autenticado.
    """
    return current_user