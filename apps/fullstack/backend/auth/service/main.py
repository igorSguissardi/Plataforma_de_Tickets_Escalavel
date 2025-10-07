"""
Módulo principal da API de Autenticação (Auth Service).

Responsável pela inicialização do aplicativo FastAPI, configuração de
middlewares (CORS), rotas de login/usuário, inicialização do banco
de dados (criação de tabelas) e instrumentação para métricas Prometheus.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
import uvicorn
from routers import Login_routers
from fastapi.security import HTTPBearer
from db.db import create_tables
from contextlib import asynccontextmanager
from config import settings
# Prometheus instrumentation
from prometheus_fastapi_instrumentator import Instrumentator

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Função de ciclo de vida do aplicativo (lifespan), executada durante a inicialização e o desligamento.

    Verifica as configurações obrigatórias, inicializa o banco de dados e
    configura a instrumentação Prometheus.

    Parâmetros:
        app (FastAPI): Instância do aplicativo FastAPI.

    Retorna:
        AsyncContextManager: Gerenciador de contexto assíncrono.
  """
    if not settings.validate_required_settings():
        print("❌ Configuração incompleta! Verifique o arquivo .env")
        raise RuntimeError("Configuração inválida")
    
    settings.print_settings()
    
    print("Creating tables...")
    create_tables()
    print("Tables created.")

    # Instrumenta métricas Prometheus e expõe em /metrics
    Instrumentator().instrument(app).expose(app, include_in_schema=False, endpoint="/metrics")

    yield

# Criar uma instância do aplicativo FastAPI
app = FastAPI(
    title=settings.APP_NAME, 
    version=settings.APP_VERSION, 
    root_path=settings.API_V1_PREFIX, 
    lifespan=lifespan,
    debug=settings.DEBUG
)

# Configuração do esquema de segurança para o Swagger
security_scheme = HTTPBearer(
    bearerFormat="JWT",
    scheme_name="Bearer"
)

# Função para personalizar a documentação OpenAPI
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="API de autenticação com JWT e gestão de usuários",
        routes=app.routes,
    )
    
    if "components" not in openapi_schema:
        openapi_schema["components"] = {}

    if "securitySchemes" not in openapi_schema["components"]:
        openapi_schema["components"]["securitySchemes"] = {}

    # Adiciona o esquema de segurança corretamente
    openapi_schema["components"]["securitySchemes"]["Bearer"] = {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
    }

    # Aplica a segurança globalmente
    openapi_schema["security"] = [{"Bearer": []}]
    
    app.openapi_schema = openapi_schema
    return openapi_schema


# Aplica o esquema personalizado
app.openapi = custom_openapi

# Middleware de CORS usando configurações centralizadas
cors_settings = settings.get_cors_settings()
# Força origem específica para credenciais
cors_settings["allow_origins"] = ["*"]
app.add_middleware(
    CORSMiddleware,
    **cors_settings
)

app.include_router(Login_routers)

if __name__ == "__main__":
    uvicorn.run(
        "main:app", 
        host=settings.HOST, 
        port=settings.PORT, 
        log_level=settings.LOG_LEVEL.lower(),
        reload=settings.is_development()
    )
