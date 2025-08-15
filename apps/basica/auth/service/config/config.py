"""
Configuração de acesso ao banco de dados utilizando Pydantic e variáveis de ambiente.
Carrega a URL do banco de dados definida em .env.
"""

from pydantic import BaseSettings, Field
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    """
    Classe de configurações para acesso ao banco de dados.
    Utiliza Pydantic para validar e carregar a variável DATABASE_URL do ambiente.
    
    Attributes:
        db_url (str): URL de conexão do banco de dados, obtida da variável de ambiente DATABASE_URL.
    """
    db_url: str = Field(..., env='DATABASE_URL')

settings = Settings()

database_url = settings.db_url