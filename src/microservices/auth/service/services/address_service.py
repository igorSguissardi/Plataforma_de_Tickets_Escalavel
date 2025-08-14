"""
Serviço para regras de negócio relacionadas aos endereços
"""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from models.User_model import UserAddress
from schemas.User_schema import AddressCreate
from services.user_service import UserService


class AddressService:
    """Serviço para operações relacionadas aos endereços"""
    
    @staticmethod
    def create_address(user_id: str, address_data: AddressCreate, db: Session) -> UserAddress:
        """
        Cria um novo endereço para um usuário
        
        Args:
            user_id: ID do usuário
            address_data: Dados do endereço
            db: Sessão do banco de dados
            
        Returns:
            UserAddress: Endereço criado
            
        Raises:
            HTTPException: Se usuário não for encontrado
        """
        # Verifica se o usuário existe
        user = UserService.get_user_by_id(user_id, db)

        # Se este será o endereço padrão, remove o padrão dos outros
        if address_data.is_default:
            AddressService._unset_default_addresses(user_id, db)

        # Cria o novo endereço
        new_address = UserAddress(
            user_id=user_id,
            **address_data.dict()
        )

        db.add(new_address)
        db.commit()
        db.refresh(new_address)

        return new_address
    
    @staticmethod
    def list_user_addresses(user_id: str, db: Session) -> list[UserAddress]:
        """
        Lista todos os endereços de um usuário
        
        Args:
            user_id: ID do usuário
            db: Sessão do banco de dados
            
        Returns:
            list[UserAddress]: Lista de endereços
            
        Raises:
            HTTPException: Se usuário não for encontrado
        """
        # Verifica se o usuário existe
        UserService.get_user_by_id(user_id, db)

        # Busca os endereços
        addresses = db.query(UserAddress).filter(UserAddress.user_id == user_id).all()
        return addresses
    
    @staticmethod
    def get_default_address(user_id: str, db: Session) -> UserAddress:
        """
        Busca o endereço padrão de um usuário
        
        Args:
            user_id: ID do usuário
            db: Sessão do banco de dados
            
        Returns:
            UserAddress: Endereço padrão ou None
        """
        return db.query(UserAddress).filter(
            UserAddress.user_id == user_id,
            UserAddress.is_default == True
        ).first()
    
    @staticmethod
    def update_address(address_id: str, address_data: AddressCreate, db: Session) -> UserAddress:
        """
        Atualiza um endereço existente
        
        Args:
            address_id: ID do endereço
            address_data: Novos dados do endereço
            db: Sessão do banco de dados
            
        Returns:
            UserAddress: Endereço atualizado
            
        Raises:
            HTTPException: Se endereço não for encontrado
        """
        address = db.query(UserAddress).filter(UserAddress.id == address_id).first()
        
        if not address:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Endereço não encontrado"
            )

        # Se está definindo como padrão, remove padrão dos outros
        if address_data.is_default and not address.is_default:
            AddressService._unset_default_addresses(address.user_id, db)

        # Atualiza os campos
        for field, value in address_data.dict().items():
            setattr(address, field, value)

        db.commit()
        db.refresh(address)

        return address
    
    @staticmethod
    def delete_address(address_id: str, db: Session) -> None:
        """
        Remove um endereço
        
        Args:
            address_id: ID do endereço
            db: Sessão do banco de dados
            
        Raises:
            HTTPException: Se endereço não for encontrado
        """
        address = db.query(UserAddress).filter(UserAddress.id == address_id).first()
        
        if not address:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Endereço não encontrado"
            )

        db.delete(address)
        db.commit()
    
    @staticmethod
    def _unset_default_addresses(user_id: str, db: Session) -> None:
        """
        Remove a marcação de padrão de todos os endereços do usuário
        
        Args:
            user_id: ID do usuário
            db: Sessão do banco de dados
        """
        db.query(UserAddress).filter(
            UserAddress.user_id == user_id,
            UserAddress.is_default == True
        ).update({"is_default": False})
        db.commit()
