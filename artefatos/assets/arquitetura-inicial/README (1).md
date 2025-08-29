# 🔐 Microserviço de Autenticação

Sistema robusto de autenticação JWT com gestão de usuários e endereços, desenvolvido com FastAPI e PostgreSQL.

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-green.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)

## 📋 Índice.

- [Visão Geral](#-visão-geral)
- [Características](#-características)
- [Arquitetura](#-arquitetura)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Uso](#-uso)
- [API Endpoints](#-api-endpoints)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Desenvolvimento](#-desenvolvimento)
- [Testes](#-testes)
- [Deploy](#-deploy)
- [Contribuição](#-contribuição)

## 🎯 Visão Geral

Este microserviço fornece um sistema completo de autenticação com:

- **Registro e login de usuários** com validação robusta
- **Autenticação JWT** com tokens seguros
- **Reset de senha** via email
- **Gestão de endereços** com múltiplos endereços por usuário
- **Estrutura moderna** seguindo princípios SOLID
- **Configuração flexível** para diferentes ambientes

## ✨ Características

### 🔒 Segurança
- Hash de senhas com **bcrypt**
- Tokens **JWT** com expiração configurável
- Validação de **políticas de senha** customizáveis
- Verificação de **contas ativas**
- Rate limiting configurável

### 👤 Gestão de Usuários
- Registro com dados pessoais completos
- Validação de **email único** e **CPF único**
- Campos: nome, email, CPF, telefone, data nascimento
- Sistema de **admin/usuário comum**

### 📍 Gestão de Endereços
- **Múltiplos endereços** por usuário
- **Endereço padrão** configurável
- Campos completos: rua, número, complemento, bairro, cidade, estado, CEP

### 🛠️ Qualidade do Código
- **Arquitetura em camadas** (Router → Service → Model)
- **Separação de responsabilidades**
- **Configurações centralizadas**
- **Validações com Pydantic**
- **Documentação automática** (Swagger)

## 🏗️ Arquitetura

```
┌─────────────────┐
│   FastAPI App   │ ← Interface HTTP
└─────────────────┘
         │
┌─────────────────┐
│    Routers      │ ← Endpoints da API
└─────────────────┘
         │
┌─────────────────┐
│    Services     │ ← Regras de Negócio
└─────────────────┘
         │
┌─────────────────┐
│    Models       │ ← Entidades (SQLAlchemy)
└─────────────────┘
         │
┌─────────────────┐
│   PostgreSQL    │ ← Banco de Dados
└─────────────────┘
```

### Camadas:
- **Routers**: Processamento de requests/responses HTTP
- **Services**: Lógica de negócio e validações
- **Models**: Definição das entidades e relacionamentos
- **Schemas**: Validação e serialização de dados (Pydantic)
- **Config**: Configurações centralizadas
- **Security**: Autenticação e autorização

## 🚀 Instalação

### Pré-requisitos
- Python 3.11+
- Docker e Docker Compose
- PostgreSQL (se não usar Docker)

### 1. Clone o Repositório
```bash
git clone <repository-url>
cd auth
```

### 2. Configuração Automática (Recomendado)
```bash
# Script que configura tudo automaticamente
./setup.sh
```

### 3. Configuração Manual

#### 3.1 Ambiente Virtual
```bash
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\\Scripts\\activate   # Windows
```

#### 3.2 Instalar Dependências
```bash
pip install -r requirements.txt
```

#### 3.3 Configurar Banco de Dados
```bash
# Inicia PostgreSQL com Docker
docker-compose up -d postgres
```

#### 3.4 Configurar Variáveis de Ambiente
```bash
cp .env.example .env
# Edite o .env conforme necessário
```

#### 3.5 Executar Migrações
```bash
python migrate_users.py
```

## ⚙️ Configuração

### Arquivo `.env`

Principais configurações:

```bash
# Banco de Dados
DATABASE_URL=postgresql://admin:example_password@localhost:5432/myapp_db

# Segurança JWT
SECRET_KEY=sua-chave-super-secreta-com-pelo-menos-32-caracteres
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Email (opcional - para reset de senha)
EMAIL_FROM=seu-email@dominio.com
EMAIL_PASSWORD=sua-senha-de-app
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

# Aplicação
APP_NAME=Sistema de Autenticação
DEBUG=True
ENVIRONMENT=development
HOST=0.0.0.0
PORT=8084

# CORS
ALLOWED_ORIGINS=http://localhost:3000,*

# Políticas de Senha
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=True
PASSWORD_REQUIRE_LOWERCASE=True
PASSWORD_REQUIRE_NUMBERS=True
```

### Validação de Configurações

```bash
# Verifica se todas as configurações estão corretas
python -c "from config import settings; settings.print_settings()"
```

## 🎮 Uso

### Iniciar o Servidor
```bash
# Desenvolvimento
python main.py

# ou com uvicorn
uvicorn main:app --host 0.0.0.0 --port 8084 --reload
```

### Acessar Documentação
- **Swagger UI**: http://localhost:8084/docs
- **ReDoc**: http://localhost:8084/redoc

### Exemplo de Uso da API

#### 1. Registrar Usuário
```bash
curl -X POST "http://localhost:8084/registrar" \\
-H "Content-Type: application/json" \\
-d '{
  "email": "joao@example.com",
  "password": "senha123",
  "first_name": "João",
  "last_name": "Silva",
  "cpf": "123.456.789-01",
  "phone": "+5511999999999",
  "birth_date": "1990-01-01",
  "is_admin": false
}'
```

#### 2. Fazer Login
```bash
curl -X POST "http://localhost:8084/token" \\
-H "Content-Type: application/x-www-form-urlencoded" \\
-d "username=joao@example.com&password=senha123"
```

#### 3. Usar Token Autenticado
```bash
# Usando o token retornado no login
curl -X GET "http://localhost:8084/usuarios/123" \\
-H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 📋 API Endpoints

### 🔓 Públicos (sem autenticação)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/registrar` | Registra novo usuário |
| `POST` | `/token` | Login e obtenção de token |
| `POST` | `/solicitar-redefinicao-senha` | Solicita reset de senha |
| `POST` | `/redefinir-senha` | Confirma reset com token |

### 🔒 Protegidos (requer autenticação)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/usuarios` | Lista todos os usuários |
| `GET` | `/usuarios/{id}` | Busca usuário por ID |
| `POST` | `/usuarios/{id}/enderecos` | Adiciona endereço |
| `GET` | `/usuarios/{id}/enderecos` | Lista endereços do usuário |

### Schemas de Request/Response

Ver documentação detalhada em: [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)


## Exemplos de payloads e respostas

Abaixo há exemplos práticos para os principais endpoints do serviço de autenticação.

### Registrar usuário
POST /registrar
Payload exemplo:

```json
{
    "email": "joao@example.com",
    "password": "senhaSegura123",
    "first_name": "João",
    "last_name": "Silva",
    "cpf": "123.456.789-01",
    "phone": "+5511999999999",
    "birth_date": "1990-01-01",
    "is_admin": false
}
```

Resposta (201):

```json
{
    "message": "Usuário criado com sucesso",
    "user_id": "<uuid>"
}
```

### Login / Obter token
POST /token
Content-Type: application/x-www-form-urlencoded

Exemplo de body (form data):

```
username=joao@example.com&password=senhaSegura123
```

Resposta (200):

```json
{
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer"
}
```

Use o token nas chamadas protegidas:

Header: Authorization: Bearer <access_token>

### Solicitar redefinição de senha
POST /solicitar-redefinicao-senha

```json
{
    "email": "joao@example.com"
}
```

Resposta (200):

```json
{ "message": "Se o e-mail existir, um token de redefinição foi enviado." }
```

### Redefinir senha
POST /redefinir-senha

```json
{
    "token": "token-enviado-por-email",
    "new_password": "novaSenhaSegura123"
}
```

Resposta (200):

```json
{ "message": "Senha redefinida com sucesso." }
```

### Criar endereço de usuário
POST /usuarios/{user_id}/enderecos
Headers: Authorization: Bearer <token>

Payload exemplo:

```json
{
    "is_default": true,
    "street_address": "Av. Exemplo",
    "number": "123",
    "complement": "Apto 10",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "zip_code": "01001-000",
    "country": "BR"
}
```

Resposta (201):

```json
{
    "id": "<uuid>",
    "user_id": "<uuid>",
    "is_default": true,
    "street_address": "Av. Exemplo",
    "number": "123",
    "complement": "Apto 10",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "zip_code": "01001-000",
    "country": "BR"
}
```

### Listar usuários (protegido)
GET /usuarios
Headers: Authorization: Bearer <token>

Resposta (200): lista de `UserResponse` conforme schema em `schemas/User_schema.py`.

### Obter usuário por ID (protegido)
GET /usuarios/{user_id}
Headers: Authorization: Bearer <token>

Resposta (200): `UserResponse`.

### Obter perfil do usuário atual (protegido)
GET /usuarios/me
Headers: Authorization: Bearer <token>

Resposta (200): `UserResponse` do usuário autenticado.

---

Consulte os schemas em `apps/basica/auth/service/schemas/` para ver os campos e tipos com precisão.

## 📁 Estrutura do Projeto

```
auth/
├── 📁 config/              # Configurações
│   ├── __init__.py
│   ├── environment.py      # Settings centralizadas
├── 📁 db/                  # Banco de dados
│   ├── __init__.py
│   ├── base.py            # Base do SQLAlchemy
│   └── db.py              # Conexão e sessões
├── 📁 models/             # Modelos do banco
│   ├── __init__.py
│   └── User_model.py      # User e UserAddress
├── 📁 routers/            # Endpoints da API
│   ├── __init__.py
│   └── Login_routers.py   # Rotas de autenticação
├── 📁 schemas/            # Validação Pydantic
│   ├── __init__.py
│   ├── User_schema.py     # Schemas de usuário
│   └── Password_schema.py # Schemas de senha
├── 📁 security/           # Autenticação e segurança
│   └── security.py        # JWT, hashing, etc.
├── 📁 services/           # Regras de negócio
│   ├── __init__.py
│   ├── user_service.py    # Lógica de usuários
│   ├── auth_service.py    # Lógica de autenticação
│   └── address_service.py # Lógica de endereços
├── 📁 docs/               # Documentação
├── 📄 main.py             # Aplicação FastAPI
├── 📄 requirements.txt    # Dependências Python
```

## 🔧 Desenvolvimento

### Configurar Ambiente de Desenvolvimento

```bash
# 1. Clonar e configurar
git clone <repo>
cd auth
python setup_environment.py

# 2. Ativar ambiente virtual
source venv/bin/activate

# 3. Instalar dependências de desenvolvimento
pip install pytest pytest-mock requests

# 4. Executar testes
python test_new_structure.py
```

### Adicionar Novos Endpoints

1. **Definir Schema** em `schemas/`
2. **Implementar Service** em `services/`
3. **Criar Endpoint** em `routers/`
4. **Adicionar Testes**

Exemplo:
```python
# 1. Schema
class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None

# 2. Service
@staticmethod
def update_user(user_id: str, user_data: UserUpdate, db: Session):
    # ... lógica

# 3. Router
@router.put("/usuarios/{user_id}")
async def atualizar_usuario(user_id: str, user_data: UserUpdate, db: Session = Depends(get_db)):
    return UserService.update_user(user_id, user_data, db)
```

### Padrões de Código

- **Services**: Sempre retornam objetos ou levantam `HTTPException`
- **Routers**: Apenas chamam services e retornam responses
- **Schemas**: Usar `Optional` para campos opcionais
- **Validações**: Implementar nos services, não nos routers


## 🚢 Deploy

### Docker

```bash
# Build da imagem
docker build -t auth-service .

# Executar com Docker Compose
docker-compose up -d
```

### Produção

1. **Configurar variáveis de ambiente de produção**
2. **Usar HTTPS** (certificado SSL/TLS)
3. **Configurar proxy reverso** (Nginx)
4. **Monitoramento** (logs, métricas)
5. **Backup** do banco de dados

Exemplo `.env` de produção:
```bash
DATABASE_URL=postgresql://user:pass@prod-db:5432/auth_prod
SECRET_KEY=chave-super-secreta-gerada-com-openssl
DEBUG=False
ENVIRONMENT=production
ALLOWED_ORIGINS=https://app.meudominio.com
```

## 📊 Monitoramento

### Logs
```bash
# Ver logs da aplicação
tail -f app.log

# Logs do banco (Docker)
docker-compose logs postgres
```

### Métricas Recomendadas
- Tempo de resposta dos endpoints
- Taxa de erro por endpoint
- Número de registros/logins por hora
- Uso de CPU/memória
- Conexões ativas do banco

## 🔒 Segurança

### Implementadas
- ✅ Hash de senhas com bcrypt
- ✅ Tokens JWT com expiração
- ✅ Validação de input (Pydantic)
- ✅ Rate limiting configurável
- ✅ CORS configurável
- ✅ Verificação de contas ativas

### Recomendações Adicionais
- [ ] Rate limiting por IP
- [ ] Auditoria de ações (logs)
- [ ] 2FA (autenticação dois fatores)
- [ ] Criptografia de dados sensíveis
- [ ] Backup automático
- [ ] Alertas de segurança
