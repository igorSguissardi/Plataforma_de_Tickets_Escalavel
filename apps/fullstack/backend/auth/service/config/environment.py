"""
    Repositório centralizado para todas as configurações da aplicação.

    As configurações são carregadas a partir de variáveis de ambiente (via arquivo .env)
    ou utilizam valores padrão seguros. Esta classe fornece acesso estruturado a:
    - Strings de conexão com o banco de dados.
    - Configurações de segurança JWT (chaves secretas, algoritmo, expiração de tokens).
    - Credenciais de serviço de email (SMTP).
    - Políticas de reset de senha e complexidade.
    - Metadados da aplicação, configurações de CORS e Rate Limiting.
    """
import os
from typing import Optional
from dotenv import load_dotenv

# Carrega variáveis do arquivo .env
load_dotenv()

class Settings:
    """Classe de configurações centralizadas"""
    
    # Configurações de Banco de Dados
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/auth_db")
    DATABASE_ECHO: bool = os.getenv("DATABASE_ECHO", "False").lower() == "true"
    
    # Configurações de Segurança JWT
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-this-secret-key-in-production")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))
    
    # Configurações de Email
    EMAIL_FROM: Optional[str] = os.getenv("EMAIL_FROM")
    EMAIL_PASSWORD: Optional[str] = os.getenv("EMAIL_PASSWORD")
    SMTP_HOST: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USE_TLS: bool = os.getenv("SMTP_USE_TLS", "True").lower() == "true"
    
    # Configurações de Reset de Senha
    PASSWORD_RESET_TOKEN_EXPIRE_HOURS: int = int(os.getenv("PASSWORD_RESET_TOKEN_EXPIRE_HOURS", "1"))
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")
    
    # Configurações da Aplicação
    APP_NAME: str = os.getenv("APP_NAME", "Sistema de Autenticação")
    APP_VERSION: str = os.getenv("APP_VERSION", "2.0.0")
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    
    # Configurações de API
    API_V1_PREFIX: str = os.getenv("API_V1_PREFIX", "/api/auth")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8084"))
    
    # Configurações de CORS
    ALLOWED_ORIGINS: list = os.getenv("ALLOWED_ORIGINS", "*").split(",")
    ALLOWED_METHODS: list = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    ALLOWED_HEADERS: list = ["*"]
    
    # Configurações de Segurança
    PASSWORD_MIN_LENGTH: int = int(os.getenv("PASSWORD_MIN_LENGTH", "8"))
    PASSWORD_REQUIRE_UPPERCASE: bool = os.getenv("PASSWORD_REQUIRE_UPPERCASE", "True").lower() == "true"
    PASSWORD_REQUIRE_LOWERCASE: bool = os.getenv("PASSWORD_REQUIRE_LOWERCASE", "True").lower() == "true"
    PASSWORD_REQUIRE_NUMBERS: bool = os.getenv("PASSWORD_REQUIRE_NUMBERS", "True").lower() == "true"
    PASSWORD_REQUIRE_SPECIAL: bool = os.getenv("PASSWORD_REQUIRE_SPECIAL", "False").lower() == "true"
    
    # Configurações de Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))
    LOGIN_RATE_LIMIT_PER_MINUTE: int = int(os.getenv("LOGIN_RATE_LIMIT_PER_MINUTE", "5"))
    
    # Configurações de Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    LOG_FORMAT: str = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    
    @classmethod
    def validate_required_settings(cls) -> bool:
        """
        Verifica se as variáveis de ambiente críticas (DATABASE_URL e SECRET_KEY)
        foram definidas e não estão usando valores padrão inseguros.

        Se variáveis ausentes ou inseguras forem detectadas, uma mensagem de aviso
        é impressa no console para alertar o desenvolvedor.

        Returns:
            bool: True se todas as variáveis obrigatórias estiverem configuradas
                  corretamente, False caso contrário.
        """
        required_vars = [
            "DATABASE_URL",
            "SECRET_KEY"
        ]
        
        missing_vars = []
        for var in required_vars:
            if not getattr(cls, var) or getattr(cls, var) == f"change-this-{var.lower()}-in-production":
                missing_vars.append(var)
        
        if missing_vars:
            print(f"⚠️  Variáveis de ambiente obrigatórias não definidas: {', '.join(missing_vars)}")
            return False
        
        return True
    
    @classmethod
    def is_production(cls) -> bool:
        """Verifica se está em ambiente de produção"""
        return cls.ENVIRONMENT.lower() == "production"
    
    @classmethod
    def is_development(cls) -> bool:
        """Verifica se está em ambiente de desenvolvimento"""
        return cls.ENVIRONMENT.lower() == "development"
    
    @classmethod
    def get_database_url(cls) -> str:
        """Retorna a URL do banco de dados"""
        return cls.DATABASE_URL
    
    @classmethod
    def get_cors_settings(cls) -> dict:
        """Retorna configurações de CORS"""
        return {
            "allow_origins": cls.ALLOWED_ORIGINS,
            "allow_methods": cls.ALLOWED_METHODS,
            "allow_headers": cls.ALLOWED_HEADERS,
            "allow_credentials": True
        }
    
    @classmethod
    def print_settings(cls):
        """Imprime as configurações atuais (sem dados sensíveis)"""
        print("🔧 Configurações do Sistema:")
        print(f"   App: {cls.APP_NAME} v{cls.APP_VERSION}")
        print(f"   Ambiente: {cls.ENVIRONMENT}")
        print(f"   Debug: {cls.DEBUG}")
        print(f"   Host: {cls.HOST}:{cls.PORT}")
        print(f"   Database: {'✅ Configurado' if cls.DATABASE_URL else '❌ Não configurado'}")
        print(f"   JWT Secret: {'✅ Configurado' if cls.SECRET_KEY and cls.SECRET_KEY != 'change-this-secret-key-in-production' else '❌ Usando chave padrão (INSEGURO!)'}")
        print(f"   Email: {'✅ Configurado' if cls.EMAIL_FROM and cls.EMAIL_PASSWORD else '❌ Não configurado'}")
        print(f"   CORS Origins: {cls.ALLOWED_ORIGINS}")

# Instância global das configurações
settings = Settings()

# Validação inicial
if __name__ == "__main__":
    settings.print_settings()
    
    if not settings.validate_required_settings():
        print("\n❌ Configuração incompleta! Verifique o arquivo .env")
        exit(1)
    else:
        print("\n✅ Configurações validadas com sucesso!")
