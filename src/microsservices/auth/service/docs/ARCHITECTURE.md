# 🏗️ Arquitetura Técnica - Microserviço de Autenticação

Documentação detalhada da arquitetura, design patterns e decisões técnicas do sistema.

## 📋 Índice

- [Visão Geral da Arquitetura](#-visão-geral-da-arquitetura)
- [Padrões de Design](#-padrões-de-design)
- [Estrutura de Camadas](#-estrutura-de-camadas)
- [Fluxo de Dados](#-fluxo-de-dados)
- [Banco de Dados](#-banco-de-dados)
- [Segurança](#-segurança)
- [Configurações](#-configurações)
- [Decisões Técnicas](#-decisões-técnicas)
- [Escalabilidade](#-escalabilidade)
- [Monitoramento](#-monitoramento)

## 🏛️ Visão Geral da Arquitetura

### Arquitetura em Camadas

```mermaid
graph TB
    Client[Cliente/Frontend] --> Router[Camada de Routers]
    Router --> Service[Camada de Services]
    Service --> Model[Camada de Models]
    Model --> DB[(PostgreSQL)]
    
    subgraph "FastAPI Application"
        Router
        Service
        Model
        Config[Configurações]
        Security[Segurança]
        Schemas[Validação]
    end
    
    Router -.-> Security
    Service -.-> Config
    Router -.-> Schemas
```

### Princípios Arquiteturais

1. **Separation of Concerns**: Cada camada tem responsabilidade única
2. **Dependency Injection**: FastAPI gerencia dependências automaticamente
3. **Clean Architecture**: Lógica de negócio independente de frameworks
4. **Single Responsibility**: Cada classe/função tem uma responsabilidade
5. **Open/Closed Principle**: Aberto para extensão, fechado para modificação

## 🎨 Padrões de Design

### 1. Repository Pattern (Implícito)
```python
# Services atuam como repositories abstraindo acesso aos dados
class UserService:
    @staticmethod
    def get_user_by_id(user_id: str, db: Session) -> User:
        return db.query(User).filter(User.id == user_id).first()
```

### 2. Service Layer Pattern
```python
# Lógica de negócio centralizada em services
class AuthService:
    @staticmethod
    def authenticate_user(email: str, password: str, db: Session) -> dict:
        # Validações e regras de negócio aqui
        pass
```

### 3. Dependency Injection
```python
# FastAPI injeta dependências automaticamente
@router.post("/usuarios")
async def criar_usuario(
    user_data: UserCreate,           # Schema validation
    db: Session = Depends(get_db),   # Database session
    current_user = Depends(get_current_user)  # Authentication
):
    return UserService.create_user(user_data, db)
```

### 4. Factory Pattern
```python
# Configurações centralizadas
class Settings:
    @classmethod
    def get_database_url(cls) -> str:
        return cls.DATABASE_URL
```

### 5. Strategy Pattern (Validadores)
```python
# Diferentes estratégias de validação
class PasswordValidator:
    @staticmethod
    def validate_password(password: str) -> tuple[bool, List[str]]:
        # Estratégia configurável de validação
        pass
```

## 🎯 Estrutura de Camadas

### 1. Camada de Apresentação (Routers)
```python
# routers/Login_routers.py
@router.post("/registrar")
async def registrar_usuario(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Responsabilidades:
    - Receber requisições HTTP
    - Validar dados de entrada (via schemas)
    - Chamar services apropriados
    - Retornar respostas HTTP
    """
    return UserService.create_user(user_data, db)
```

**Características:**
- ✅ Não contém lógica de negócio
- ✅ Apenas coordena chamadas
- ✅ Trata apenas aspectos HTTP
- ✅ Validação via Pydantic schemas

### 2. Camada de Negócio (Services)
```python
# services/user_service.py
class UserService:
    @staticmethod
    def create_user(user_data: UserCreate, db: Session) -> User:
        """
        Responsabilidades:
        - Implementar regras de negócio
        - Validações de domínio
        - Orquestrar operações complexas
        - Tratar exceções de negócio
        """
        # Verifica duplicatas
        if UserService._email_exists(user_data.email, db):
            raise HTTPException(...)
        
        # Cria usuário
        new_user = User(**user_data.dict())
        db.add(new_user)
        db.commit()
        
        return new_user
```

**Características:**
- ✅ Contém toda lógica de negócio
- ✅ Independente de frameworks
- ✅ Facilmente testável
- ✅ Reutilizável em diferentes contextos

### 3. Camada de Dados (Models)
```python
# models/User_model.py
class User(Base):
    """
    Responsabilidades:
    - Definir estrutura de dados
    - Mapeamento ORM
    - Relacionamentos entre entidades
    - Validações de banco
    """
    __tablename__ = "users"
    
    id = mapped_column(UUID, primary_key=True)
    email = mapped_column(String, unique=True)
    # ...
    
    def verify_password(self, password: str) -> bool:
        return pwd_context.verify(password, self.password_hash)
```

**Características:**
- ✅ Representa entidades do domínio
- ✅ Encapsula dados e comportamentos básicos
- ✅ Mapeamento transparente com banco
- ✅ Relacionamentos bem definidos

### 4. Camada de Validação (Schemas)
```python
# schemas/User_schema.py
class UserCreate(BaseModel):
    """
    Responsabilidades:
    - Validar dados de entrada
    - Serializar/deserializar JSON
    - Documentar API automaticamente
    - Type hints para IDEs
    """
    email: EmailStr
    password: str
    first_name: str
    
    @validator('password')
    def validate_password(cls, v):
        # Validações específicas
        return v
```

## 🌊 Fluxo de Dados

### Fluxo de Criação de Usuário

```mermaid
sequenceDiagram
    participant Client
    participant Router
    participant Service
    participant Model
    participant DB
    
    Client->>Router: POST /registrar + UserCreate
    Router->>Router: Validar schema (Pydantic)
    Router->>Service: UserService.create_user()
    Service->>Service: Validar regras de negócio
    Service->>DB: Verificar email único
    Service->>Model: Criar instância User
    Service->>DB: db.add() + db.commit()
    DB-->>Service: User criado
    Service-->>Router: User object
    Router-->>Client: JSON response
```

### Fluxo de Autenticação

```mermaid
sequenceDiagram
    participant Client
    participant Router
    participant AuthService
    participant UserService
    participant Security
    participant DB
    
    Client->>Router: POST /token + credentials
    Router->>AuthService: authenticate_user()
    AuthService->>UserService: get_user_by_email()
    UserService->>DB: Query user
    DB-->>UserService: User data
    UserService-->>AuthService: User object
    AuthService->>AuthService: validate_credentials()
    AuthService->>Security: create_access_token()
    Security-->>AuthService: JWT token
    AuthService-->>Router: Token data
    Router-->>Client: Token + user info
```

## 🗄️ Banco de Dados

### Modelo de Dados

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        string cpf UK
        string phone
        date birth_date
        boolean is_active
        boolean is_admin
        timestamp created_at
        timestamp updated_at
    }
    
    USER_ADDRESSES {
        uuid id PK
        uuid user_id FK
        boolean is_default
        string street_address
        string number
        string complement
        string neighborhood
        string city
        string state
        string zip_code
        string country
        timestamp created_at
        timestamp updated_at
    }
    
    USERS ||--o{ USER_ADDRESSES : has
```

### Estratégias de Banco

#### Conexões
```python
# Singleton pattern para engine
def get_engine():
    global engine
    if engine is None:
        with _db_lock:
            if engine is None:
                engine = create_engine(DATABASE_URL)
    return engine
```

#### Sessões
```python
# Context manager para sessões
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

#### Migrações
```python
# Script de migração para mudanças de schema
def migrate_users():
    # Backup automático
    # Execução de DDL
    # Migração de dados
    # Validação
```

## 🔐 Segurança

### Camadas de Segurança

1. **Autenticação**
   ```python
   # JWT tokens com expiração
   def create_access_token(data: dict, expires_delta: timedelta = None):
       to_encode = data.copy()
       expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
       to_encode.update({"exp": expire})
       return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
   ```

2. **Autorização**
   ```python
   # Middleware de verificação de permissões
   async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
       # Validar token
       # Verificar usuário ativo
       # Retornar usuário autenticado
   ```

3. **Validação de Input**
   ```python
   # Pydantic schemas com validações
   class UserCreate(BaseModel):
       email: EmailStr  # Validação automática de email
       password: str = Field(min_length=8)  # Validação de tamanho
   ```

4. **Hash de Senhas**
   ```python
   # bcrypt para hash seguro
   pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
   
   def hash_password(password: str) -> str:
       return pwd_context.hash(password)
   ```

### Configurações de Segurança

```python
# Configurações centralizadas
class SecuritySettings:
    SECRET_KEY: str  # Chave para JWT
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    PASSWORD_MIN_LENGTH: int = 8
    BCRYPT_ROUNDS: int = 12
```

## ⚙️ Configurações

### Sistema de Configuração

```mermaid
graph LR
    A[.env file] --> B[Environment Variables]
    B --> C[Settings Class]
    C --> D[Application Components]
    
    E[.env.example] -.-> A
    F[Validators] -.-> C
```

### Hierarquia de Configurações

1. **Variáveis de Ambiente** (maior prioridade)
2. **Arquivo .env**
3. **Valores padrão** (menor prioridade)

```python
class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://...")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "development-key")
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    
    @classmethod
    def validate_required_settings(cls) -> bool:
        # Validação de configurações obrigatórias
        pass
```

### Ambientes

- **Development**: Debug ativo, logs verbosos
- **Testing**: Banco em memória, mocks
- **Production**: Otimizações, segurança máxima

## 🤔 Decisões Técnicas

### Por que FastAPI?
- ✅ **Performance**: Uma das frameworks mais rápidas
- ✅ **Type Hints**: Suporte nativo a tipos Python
- ✅ **Documentação automática**: Swagger/OpenAPI
- ✅ **Validação automática**: Pydantic integration
- ✅ **Async support**: Para operações I/O

### Por que PostgreSQL?
- ✅ **ACID compliance**: Transações confiáveis
- ✅ **UUID support**: IDs únicos nativos
- ✅ **JSON support**: Campos flexíveis se necessário
- ✅ **Extensibilidade**: Rich ecosystem
- ✅ **Performance**: Otimizações avançadas

### Por que SQLAlchemy?
- ✅ **ORM maduro**: Abstração robusta
- ✅ **Migration support**: Alembic integration
- ✅ **Relationship mapping**: Relacionamentos complexos
- ✅ **Query optimization**: Lazy loading, joins
- ✅ **Type safety**: Typed models

### Por que bcrypt?
- ✅ **Adaptive hashing**: Cresce com poder computacional
- ✅ **Salt automático**: Proteção contra rainbow tables
- ✅ **Industry standard**: Amplamente adotado
- ✅ **Python support**: Biblioteca madura

### Por que JWT?
- ✅ **Stateless**: Não requer storage servidor
- ✅ **Scalable**: Funciona com múltiplos serviços
- ✅ **Standard**: RFC 7519
- ✅ **Payload**: Pode carregar dados do usuário
- ✅ **Expiration**: Controle de validade automático

## 📈 Escalabilidade

### Estratégias de Escalabilidade

#### Horizontal Scaling
```python
# Aplicação stateless permite múltiplas instâncias
# Load balancer → [App1, App2, App3] → Database
```

#### Database Scaling
```python
# Connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=30,
    pool_pre_ping=True
)
```

#### Caching Strategy
```python
# Redis para cache de sessões
# Cache de queries frequentes
# Cache de validações
```

#### Microservices Ready
```python
# Estrutura preparada para:
# - Service discovery
# - API Gateway integration
# - Event-driven architecture
# - Container orchestration
```

### Performance Optimizations

1. **Database Indexes**
   ```sql
   CREATE INDEX idx_users_email ON users(email);
   CREATE INDEX idx_users_cpf ON users(cpf);
   CREATE INDEX idx_addresses_user_default ON user_addresses(user_id, is_default);
   ```

2. **Query Optimization**
   ```python
   # Eager loading para relacionamentos
   user = db.query(User).options(joinedload(User.addresses)).filter(...)
   ```

3. **Connection Pooling**
   ```python
   # Pool de conexões configurável
   SessionLocal = sessionmaker(
       bind=engine,
       autocommit=False,
       autoflush=False
   )
   ```

## 📊 Monitoramento

### Métricas Recomendadas

#### Application Metrics
- Request rate por endpoint
- Response time percentis (p50, p95, p99)
- Error rate por status code
- Active users count

#### Business Metrics
- User registrations per hour
- Login success/failure ratio
- Password reset requests
- Address operations

#### Infrastructure Metrics
- CPU/Memory usage
- Database connections
- Response time
- Disk I/O

### Logging Strategy

```python
import logging

# Structured logging
logger = logging.getLogger(__name__)

def log_user_action(user_id: str, action: str, **kwargs):
    logger.info(
        "User action",
        extra={
            "user_id": user_id,
            "action": action,
            "timestamp": datetime.utcnow(),
            **kwargs
        }
    )
```

### Health Checks

```python
@router.get("/health")
async def health_check(db: Session = Depends(get_db)):
    """
    Verifica saúde da aplicação:
    - Database connectivity
    - Configuration validity
    - External dependencies
    """
    try:
        # Test database
        db.execute("SELECT 1")
        
        # Test configuration
        assert settings.SECRET_KEY
        
        return {"status": "healthy", "timestamp": datetime.utcnow()}
    except Exception as e:
        raise HTTPException(500, f"Unhealthy: {e}")
```

---

## 🎯 Próximos Passos Arquiteturais

### Short Term
- [ ] **Testes unitários** para todos os services
- [ ] **Rate limiting** por endpoint
- [ ] **Auditoria** de ações de usuário
- [ ] **Validação** de CPF real

### Medium Term
- [ ] **Cache Redis** para sessões
- [ ] **Message queue** para emails
- [ ] **API versioning** (v1, v2)
- [ ] **Observability** (metrics, tracing)

### Long Term
- [ ] **Event sourcing** para auditoria
- [ ] **CQRS** para separar leitura/escrita
- [ ] **Multi-tenant** support
- [ ] **GraphQL** endpoints complementares

---

Esta arquitetura fornece uma base sólida, escalável e manutenível para um sistema de autenticação robusto! 🚀
