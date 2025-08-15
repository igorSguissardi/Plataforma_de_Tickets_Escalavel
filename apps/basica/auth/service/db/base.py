"""
Define a classe base para os modelos ORM do SQLAlchemy.
Utilize esta classe como herança para todos os modelos do banco de dados.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """
    Classe base para todos os modelos ORM.
    Herda de DeclarativeBase do SQLAlchemy.
    """

    pass
