"""
Módulo de configuração e gerenciamento do banco de dados para o microserviço de autenticação.
Utiliza SQLAlchemy para criar engine, sessões e manipular tabelas.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from db.base import Base  # Importação correta da Base
import os
from dotenv import load_dotenv
from threading import Lock

load_dotenv()

engine = None
SessionLocal = None
_db_lock = Lock()

def get_engine():
    """
    Cria e retorna a engine do SQLAlchemy conectada ao banco de dados.
    Utiliza variável de ambiente DATABASE_URL.
    Implementa singleton thread-safe para a engine.
    Raises:
        ValueError: Se DATABASE_URL não estiver definida.
    Returns:
        sqlalchemy.engine.Engine: Instância da engine do SQLAlchemy.
    """
    global engine
    # Double-checked locking to ensure thread safety
    if engine is None:
        with _db_lock:
            if engine is None:
                SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")
                if not SQLALCHEMY_DATABASE_URL:
                    raise ValueError("DATABASE_URL não está definida!")
                engine = create_engine(SQLALCHEMY_DATABASE_URL, echo=False) # Turned off echo for cleaner test output
    return engine

def get_session_local():
    """
    Cria e retorna a fábrica de sessões do SQLAlchemy (SessionLocal).
    Implementa singleton thread-safe para SessionLocal.
    Returns:
        sessionmaker: Fábrica de sessões do SQLAlchemy.
    """
    global SessionLocal
    if SessionLocal is None:
        with _db_lock:
            if SessionLocal is None:
                SessionLocal = sessionmaker(bind=get_engine(), autocommit=False, autoflush=False)
    return SessionLocal


def get_db():
    """
    Gerador que fornece uma sessão de banco de dados para uso em dependências do FastAPI.
    Fecha a sessão ao final do uso.
    Yields:
        sqlalchemy.orm.Session: Sessão do banco de dados.
    """
    Session = get_session_local()
    db = Session()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """
    Cria todas as tabelas do banco de dados conforme os modelos definidos.
    Importa os modelos localmente para evitar dependências circulares.
    """
    from models.User_model import User, UserAddress  # Importação local
    db_engine = get_engine()
    Base.metadata.create_all(bind=db_engine)

def drop_tables():
    """
    Remove todas as tabelas do banco de dados.
    """
    db_engine = get_engine()
    Base.metadata.drop_all(bind=db_engine)

# Chame create_tables() apenas se executado diretamente
if __name__ == "__main__":
    create_tables()