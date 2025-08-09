from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from pydantic import BaseModel
from schemas.Password_schema import PasswordReset, PasswordResetRequest
from schemas.User_schema import UserCreate, UserResponse, AddressCreate, AddressResponse
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from security.security import get_db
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
    """Registra um novo usuário no sistema"""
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
    """Autentica usuário e retorna token de acesso"""
    return AuthService.authenticate_user(form_data.username, form_data.password, db)

@router.get("/usuarios", response_model=list[UserResponse])
async def listar_usuarios(db: Session = Depends(get_db)):
    """Lista todos os usuários do sistema"""
    return UserService.list_all_users(db)


@router.post("/solicitar-redefinicao-senha")
async def solicitar_redefinicao_senha(
    request: PasswordResetRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Inicia o processo de redefinição de senha"""
    return AuthService.request_password_reset(request, background_tasks, db)

@router.post("/redefinir-senha")
async def redefinir_senha(
    reset_data: PasswordReset,
    db: Session = Depends(get_db)
):
    """Finaliza a redefinição de senha com token válido"""
    return AuthService.reset_password(reset_data, db)

@router.get("/usuarios/{user_id}", response_model=UserResponse)
async def get_user_by_id(user_id: str, db: Session = Depends(get_db)):
    """Obtém um usuário pelo ID"""
    return UserService.get_user_by_id(user_id, db)

@router.post("/usuarios/{user_id}/enderecos", response_model=AddressResponse)
async def criar_endereco(
    user_id: str,
    address_data: AddressCreate,
    db: Session = Depends(get_db)
):
    """Adiciona um novo endereço para o usuário"""
    return AddressService.create_address(user_id, address_data, db)

@router.get("/usuarios/{user_id}/enderecos", response_model=list[AddressResponse])
async def listar_enderecos_usuario(
    user_id: str,
    db: Session = Depends(get_db)
):
    """Lista todos os endereços de um usuário"""
    return AddressService.list_user_addresses(user_id, db)