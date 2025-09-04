# Diagramas de Sequência UML - AUTH


## Visão Geral

O microsserviço de autenticação é responsável por gerenciar usuários, autenticação, autorização e endereços. Implementado com FastAPI e SQLAlchemy, utiliza JWT para tokens de acesso e bcrypt para hash de senhas.

### Componentes principais:
- **API Router**: Endpoints REST (Login_routers.py)
- **Services**: Lógica de negócio (AuthService, UserService, AddressService)
- **Security Module**: JWT, hash de senhas, validações
- **Models**: Entidades ORM (User, UserAddress)
- **Schemas**: Validação de entrada/saída (Pydantic)

---

## Fluxo 1: Registro de Usuário

<br>
<div align="center">
    <sub>Fluxo 1: Registro de Usuário - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-auth\image-1.png" width="75%" alt="Fluxo 1: Registro de Usuário - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Endpoint
`POST /registrar`

### Descrição
Registra um novo usuário no sistema com validações de unicidade de email e CPF.

### Passos principais:
1. **Validação de email**: Verifica se o email já existe no banco
2. **Validação de CPF**: Se fornecido, verifica unicidade
3. **Criação do usuário**: Hash da senha e persistência no banco
4. **Resposta**: ID do usuário criado

### Cenários de erro:
- **400 Bad Request**: Email já cadastrado
- **400 Bad Request**: CPF já cadastrado

### Regras de negócio:
- Email é obrigatório e único
- CPF é opcional mas único quando fornecido
- Senha é hasheada automaticamente no model
- Usuários são criados como ativos por padrão

---

## Fluxo 2: Login/Autenticação

<br>
<div align="center">
    <sub>Fluxo 2: Login/Autenticação - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-auth\image-2.png" width="75%" alt="Fluxo 2: Login/Autenticação - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Endpoint
`POST /token`

### Descrição
Autentica um usuário e retorna um token JWT de acesso.

### Passos principais:
1. **Busca do usuário**: Localiza usuário pelo email
2. **Validação de credenciais**: Verifica senha e status ativo
3. **Geração de token**: Cria JWT com dados do usuário
4. **Resposta**: Token e metadados do usuário

### Cenários de erro:
- **401 Unauthorized**: Credenciais inválidas ou conta inativa

### Dados retornados (sucesso):
- `access_token`: JWT token
- `token_type`: "bearer"
- `user_id`: ID do usuário
- `is_admin`: Flag de administrador
- `full_name`: Nome completo
- `email`: Email do usuário

---

## Fluxo 3: Redefinição de Senha

### 3a. Solicitar Redefinição

<br>
<div align="center">
    <sub>Fluxo 3a: Solicitar Redefinição de Senha - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-auth\image-3.png" width="75%" alt="Fluxo 3a: Solicitar Redefinição de Senha - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint
`POST /solicitar-redefinicao-senha`

#### Descrição
Inicia o processo de redefinição de senha enviando um email com token.

#### Passos principais:
1. **Validação do usuário**: Verifica se o email existe
2. **Geração de token**: Cria token temporário para reset
3. **Envio de email**: Dispara email em background com instruções
4. **Resposta**: Confirmação de envio

#### Cenários de erro:
- **404 Not Found**: Usuário não encontrado

#### Características:
- Email é enviado como background task (não bloqueia resposta)
- Token tem tempo de expiração configurável
- Processo seguro que não expõe informações sensíveis

---

### 3b. Confirmar Redefinição

<br>
<div align="center">
    <sub>Fluxo 3b: Confirmar Redefinição de Senha - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-auth\image-4.png" width="75%" alt="Fluxo 3b: Confirmar Redefinição de Senha - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint
`POST /redefinir-senha`

#### Descrição
Finaliza a redefinição usando o token recebido por email.

#### Passos principais:
1. **Validação do token**: Verifica se token é válido e não expirou
2. **Localização do usuário**: Busca usuário pelo email do token
3. **Atualização da senha**: Hash da nova senha e persistência
4. **Resposta**: Confirmação de sucesso

#### Cenários de erro:
- **400 Bad Request**: Token inválido ou expirado
- **404 Not Found**: Usuário não encontrado

#### Segurança:
- Token é usado apenas uma vez
- Nova senha é hasheada antes de salvar
- Processo invalidação automática após uso

---

## Fluxo 4: Gerenciamento de Endereços

### 4a. Criar Endereço

<br>
<div align="center">
    <sub>Fluxo 4a: Criar Endereço - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-auth\image-5.png" width="75%" alt="Fluxo 4a: Criar Endereço - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint
`POST /usuarios/{user_id}/enderecos`

#### Descrição
Adiciona um novo endereço para um usuário específico.

#### Passos principais:
1. **Validação do usuário**: Verifica se o usuário existe
2. **Gestão de endereço padrão**: Se necessário, remove flag padrão de outros
3. **Criação do endereço**: Persiste novo endereço no banco
4. **Resposta**: Dados do endereço criado

#### Cenários de erro:
- **404 Not Found**: Usuário não encontrado

#### Regras de negócio:
- Usuário pode ter múltiplos endereços
- Apenas um endereço pode ser marcado como padrão por usuário
- Campos obrigatórios: street_address, neighborhood, city, state, zip_code

---

### 4b. Listar Endereços

<br>
<div align="center">
    <sub>Fluxo 4b: Listar Endereços - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-auth\image-6.png" width="75%" alt="Fluxo 4b: Listar Endereços - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint
`GET /usuarios/{user_id}/enderecos`

#### Descrição
Retorna todos os endereços de um usuário específico.

#### Passos principais:
1. **Validação do usuário**: Verifica se o usuário existe
2. **Busca de endereços**: Recupera todos os endereços do usuário
3. **Resposta**: Lista de endereços

#### Cenários de erro:
- **404 Not Found**: Usuário não encontrado

#### Características:
- Retorna lista vazia se usuário não tiver endereços
- Inclui flag indicando qual é o endereço padrão
- Ordenação pode ser implementada conforme necessidade


