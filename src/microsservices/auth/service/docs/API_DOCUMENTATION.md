# 📚 Documentação da API - Microserviço de Autenticação

Documentação completa dos endpoints, schemas e exemplos de uso da API.

## 🌐 Base URL

- **Desenvolvimento**: `http://localhost:8084`
- **API Prefix**: `/api/auth`
- **Documentação Interativa**: `http://localhost:8084/docs`

## 📋 Índice

- [Autenticação](#-autenticação)
- [Schemas](#-schemas)
- [Endpoints Públicos](#-endpoints-públicos)
- [Endpoints Protegidos](#-endpoints-protegidos)
- [Códigos de Status](#-códigos-de-status)
- [Exemplos de Uso](#-exemplos-de-uso)
- [Rate Limiting](#-rate-limiting)
- [Tratamento de Erros](#-tratamento-de-erros)

## 🔐 Autenticação

A API usa **JWT (JSON Web Tokens)** para autenticação.

### Como Autenticar

1. **Obter Token**: Faça login no endpoint `/token`
2. **Incluir Header**: Adicione o token no header `Authorization: Bearer <token>`
3. **Renovar quando necessário**: Tokens expiram em 30 minutos (configurável)

### Header de Autenticação
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 📝 Schemas

### UserCreate
Dados para criação de usuário.

```json
{
  "email": "string (required)",
  "password": "string (required)",
  "first_name": "string (required)",
  "last_name": "string (required)",
  "cpf": "string (optional)",
  "phone": "string (optional)",
  "birth_date": "date (optional, YYYY-MM-DD)",
  "is_admin": "boolean (optional, default: false)"
}
```

**Validações:**
- `email`: Deve ser um email válido e único
- `password`: Mínimo 8 caracteres, deve conter maiúscula, minúscula e número
- `cpf`: Deve ser único se fornecido
- `first_name`, `last_name`: Obrigatórios, máximo 100 caracteres

### UserResponse
Dados retornados de usuário.

```json
{
  "id": "uuid",
  "email": "string",
  "first_name": "string",
  "last_name": "string",
  "cpf": "string | null",
  "phone": "string | null",
  "birth_date": "date | null",
  "is_active": "boolean",
  "is_admin": "boolean"
}
```

### AddressCreate
Dados para criação de endereço.

```json
{
  "is_default": "boolean (optional, default: false)",
  "street_address": "string (required)",
  "number": "string (optional)",
  "complement": "string (optional)",
  "neighborhood": "string (required)",
  "city": "string (required)",
  "state": "string (required, 2 chars)",
  "zip_code": "string (required)",
  "country": "string (optional, default: 'BR')"
}
```

### AddressResponse
Dados retornados de endereço.

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "is_default": "boolean",
  "street_address": "string",
  "number": "string | null",
  "complement": "string | null",
  "neighborhood": "string",
  "city": "string",
  "state": "string",
  "zip_code": "string",
  "country": "string"
}
```

### PasswordResetRequest
Solicitação de reset de senha.

```json
{
  "email": "string (required)"
}
```

### PasswordReset
Confirmação de reset de senha.

```json
{
  "token": "string (required)",
  "new_password": "string (required)"
}
```

### TokenResponse
Resposta do login.

```json
{
  "access_token": "string",
  "token_type": "bearer",
  "user_id": "uuid",
  "is_admin": "boolean",
  "full_name": "string",
  "email": "string"
}
```

## 🌍 Endpoints Públicos

### POST `/registrar`
Registra um novo usuário no sistema.

**Request:**
```http
POST /registrar
Content-Type: application/json

{
  "email": "joao@example.com",
  "password": "MinhaSenh@123",
  "first_name": "João",
  "last_name": "Silva",
  "cpf": "123.456.789-01",
  "phone": "+5511999999999",
  "birth_date": "1990-01-01",
  "is_admin": false
}
```

**Response (201):**
```json
{
  "message": "Usuário criado com sucesso",
  "user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Erros:**
- `400`: Email ou CPF já cadastrado
- `422`: Dados inválidos

---

### POST `/token`
Autentica usuário e retorna token de acesso.

**Request:**
```http
POST /token
Content-Type: application/x-www-form-urlencoded

username=joao@example.com&password=MinhaSenh@123
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "is_admin": false,
  "full_name": "João Silva",
  "email": "joao@example.com"
}
```

**Erros:**
- `401`: Credenciais inválidas ou conta inativa

---

### POST `/solicitar-redefinicao-senha`
Inicia processo de redefinição de senha.

**Request:**
```http
POST /solicitar-redefinicao-senha
Content-Type: application/json

{
  "email": "joao@example.com"
}
```

**Response (200):**
```json
{
  "message": "Instruções de redefinição enviadas para o email"
}
```

**Erros:**
- `404`: Usuário não encontrado

---

### POST `/redefinir-senha`
Confirma redefinição de senha com token.

**Request:**
```http
POST /redefinir-senha
Content-Type: application/json

{
  "token": "reset-token-recebido-por-email",
  "new_password": "NovaSenha@123"
}
```

**Response (200):**
```json
{
  "message": "Senha redefinida com sucesso"
}
```

**Erros:**
- `400`: Token inválido ou expirado
- `404`: Usuário não encontrado

## 🔒 Endpoints Protegidos

> **⚠️ Importante**: Todos os endpoints abaixo requerem autenticação via token JWT.

### GET `/usuarios`
Lista todos os usuários do sistema.

**Request:**
```http
GET /usuarios
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "joao@example.com",
    "first_name": "João",
    "last_name": "Silva",
    "cpf": "123.456.789-01",
    "phone": "+5511999999999",
    "birth_date": "1990-01-01",
    "is_active": true,
    "is_admin": false
  }
]
```

---

### GET `/usuarios/{user_id}`
Busca usuário específico por ID.

**Request:**
```http
GET /usuarios/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "joao@example.com",
  "first_name": "João",
  "last_name": "Silva",
  "cpf": "123.456.789-01",
  "phone": "+5511999999999",
  "birth_date": "1990-01-01",
  "is_active": true,
  "is_admin": false
}
```

**Erros:**
- `404`: Usuário não encontrado

---

### POST `/usuarios/{user_id}/enderecos`
Adiciona novo endereço para usuário.

**Request:**
```http
POST /usuarios/550e8400-e29b-41d4-a716-446655440000/enderecos
Authorization: Bearer <token>
Content-Type: application/json

{
  "is_default": true,
  "street_address": "Rua das Flores",
  "number": "123",
  "complement": "Apto 45",
  "neighborhood": "Centro",
  "city": "São Paulo",
  "state": "SP",
  "zip_code": "01234-567",
  "country": "BR"
}
```

**Response (200):**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440000",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "is_default": true,
  "street_address": "Rua das Flores",
  "number": "123",
  "complement": "Apto 45",
  "neighborhood": "Centro",
  "city": "São Paulo",
  "state": "SP",
  "zip_code": "01234-567",
  "country": "BR"
}
```

**Erros:**
- `404`: Usuário não encontrado

---

### GET `/usuarios/{user_id}/enderecos`
Lista endereços de um usuário.

**Request:**
```http
GET /usuarios/550e8400-e29b-41d4-a716-446655440000/enderecos
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_default": true,
    "street_address": "Rua das Flores",
    "number": "123",
    "complement": "Apto 45",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "zip_code": "01234-567",
    "country": "BR"
  }
]
```

## 📊 Códigos de Status

| Código | Significado | Quando Ocorre |
|--------|-------------|---------------|
| `200` | OK | Operação bem-sucedida |
| `201` | Created | Recurso criado com sucesso |
| `400` | Bad Request | Dados inválidos ou regra de negócio violada |
| `401` | Unauthorized | Token inválido ou ausente |
| `403` | Forbidden | Token válido mas sem permissão |
| `404` | Not Found | Recurso não encontrado |
| `422` | Unprocessable Entity | Erro de validação de schema |
| `429` | Too Many Requests | Rate limit excedido |
| `500` | Internal Server Error | Erro interno do servidor |

## 🔧 Exemplos de Uso

### Fluxo Completo de Registro e Login

```bash
# 1. Registrar usuário
curl -X POST "http://localhost:8084/registrar" \\
-H "Content-Type: application/json" \\
-d '{
  "email": "maria@example.com",
  "password": "MinhaSenh@123",
  "first_name": "Maria",
  "last_name": "Santos",
  "cpf": "987.654.321-00",
  "phone": "+5511888888888",
  "birth_date": "1985-05-15"
}'

# 2. Fazer login
TOKEN=$(curl -X POST "http://localhost:8084/token" \\
-H "Content-Type: application/x-www-form-urlencoded" \\
-d "username=maria@example.com&password=MinhaSenh@123" \\
| jq -r '.access_token')

# 3. Usar token para acessar dados protegidos
curl -X GET "http://localhost:8084/usuarios" \\
-H "Authorization: Bearer $TOKEN"

# 4. Adicionar endereço
curl -X POST "http://localhost:8084/usuarios/USER_ID/enderecos" \\
-H "Authorization: Bearer $TOKEN" \\
-H "Content-Type: application/json" \\
-d '{
  "is_default": true,
  "street_address": "Av. Paulista",
  "number": "1000",
  "neighborhood": "Bela Vista",
  "city": "São Paulo",
  "state": "SP",
  "zip_code": "01310-100"
}'
```

### JavaScript (Frontend)

```javascript
// Classe para gerenciar autenticação
class AuthAPI {
  constructor(baseURL = 'http://localhost:8084') {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  // Headers com autenticação
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  // Registrar usuário
  async register(userData) {
    const response = await fetch(`${this.baseURL}/registrar`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(userData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail);
    }
    
    return response.json();
  }

  // Fazer login
  async login(email, password) {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch(`${this.baseURL}/token`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Credenciais inválidas');
    }

    const data = await response.json();
    this.token = data.access_token;
    localStorage.setItem('auth_token', this.token);
    
    return data;
  }

  // Buscar usuários
  async getUsers() {
    const response = await fetch(`${this.baseURL}/usuarios`, {
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar usuários');
    }

    return response.json();
  }

  // Adicionar endereço
  async addAddress(userId, addressData) {
    const response = await fetch(`${this.baseURL}/usuarios/${userId}/enderecos`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(addressData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail);
    }

    return response.json();
  }

  // Logout
  logout() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }
}

// Exemplo de uso
const auth = new AuthAPI();

// Registrar
try {
  await auth.register({
    email: 'test@example.com',
    password: 'TestPass@123',
    first_name: 'Test',
    last_name: 'User'
  });
  console.log('Usuário registrado!');
} catch (error) {
  console.error('Erro no registro:', error.message);
}

// Login
try {
  const loginData = await auth.login('test@example.com', 'TestPass@123');
  console.log('Login realizado:', loginData);
} catch (error) {
  console.error('Erro no login:', error.message);
}
```

### Python (Cliente)

```python
import requests
import json

class AuthClient:
    def __init__(self, base_url="http://localhost:8084"):
        self.base_url = base_url
        self.token = None
    
    def _get_headers(self):
        headers = {"Content-Type": "application/json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers
    
    def register(self, user_data):
        """Registra um novo usuário"""
        response = requests.post(
            f"{self.base_url}/registrar",
            json=user_data,
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()
    
    def login(self, email, password):
        """Faz login e armazena o token"""
        data = {"username": email, "password": password}
        response = requests.post(
            f"{self.base_url}/token",
            data=data
        )
        response.raise_for_status()
        
        login_data = response.json()
        self.token = login_data["access_token"]
        return login_data
    
    def get_users(self):
        """Lista todos os usuários"""
        response = requests.get(
            f"{self.base_url}/usuarios",
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()
    
    def add_address(self, user_id, address_data):
        """Adiciona endereço para usuário"""
        response = requests.post(
            f"{self.base_url}/usuarios/{user_id}/enderecos",
            json=address_data,
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()

# Exemplo de uso
client = AuthClient()

# Registrar
user_data = {
    "email": "python@example.com",
    "password": "PyPass@123",
    "first_name": "Python",
    "last_name": "User",
    "cpf": "111.222.333-44"
}

try:
    result = client.register(user_data)
    print(f"Usuário criado: {result}")
    
    # Login
    login_result = client.login("python@example.com", "PyPass@123")
    print(f"Login realizado: {login_result['user_id']}")
    
    # Buscar usuários
    users = client.get_users()
    print(f"Total de usuários: {len(users)}")
    
except requests.exceptions.HTTPError as e:
    print(f"Erro HTTP: {e}")
    print(f"Resposta: {e.response.text}")
```

## 🚦 Rate Limiting

A API implementa rate limiting para proteger contra ataques:

| Endpoint | Limite | Janela |
|----------|--------|--------|
| Global | 60 requests | por minuto |
| `/token` | 5 requests | por minuto |
| `/registrar` | 10 requests | por minuto |

**Headers de Rate Limit:**
- `X-RateLimit-Limit`: Limite máximo
- `X-RateLimit-Remaining`: Requests restantes
- `X-RateLimit-Reset`: Timestamp do reset

## ❌ Tratamento de Erros

### Formato Padrão de Erro

```json
{
  "detail": "Descrição do erro",
  "status_code": 400,
  "timestamp": "2025-08-08T10:30:00Z"
}
```

### Erros de Validação (422)

```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    },
    {
      "loc": ["body", "password"],
      "msg": "ensure this value has at least 8 characters",
      "type": "value_error.any_str.min_length"
    }
  ]
}
```

### Tratamento no Cliente

```javascript
// JavaScript
try {
  const response = await fetch('/registrar', { 
    method: 'POST', 
    body: JSON.stringify(userData) 
  });
  
  if (!response.ok) {
    const error = await response.json();
    
    if (response.status === 422) {
      // Erros de validação
      error.detail.forEach(err => {
        console.log(`${err.loc.join('.')}: ${err.msg}`);
      });
    } else {
      // Outros erros
      console.log(error.detail);
    }
    
    throw new Error(error.detail);
  }
  
  return response.json();
} catch (error) {
  console.error('Erro na API:', error);
}
```

```python
# Python
try:
    response = requests.post('/registrar', json=user_data)
    response.raise_for_status()
    return response.json()
    
except requests.exceptions.HTTPError as e:
    error_data = e.response.json()
    
    if e.response.status_code == 422:
        # Erros de validação
        for error in error_data['detail']:
            field = '.'.join(error['loc'])
            print(f"{field}: {error['msg']}")
    else:
        print(f"Erro: {error_data['detail']}")
        
    raise
```

---

## 📞 Suporte

Para dúvidas sobre a API:

- **Documentação Interativa**: `http://localhost:8084/docs`
- **Issues**: GitHub Issues
- **Email**: suporte@example.com

> **💡 Dica**: Use a documentação interativa (Swagger) para testar os endpoints diretamente no browser!
