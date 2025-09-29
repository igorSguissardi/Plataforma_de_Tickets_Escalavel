# Testes Funcionais do Sistema

## Sumário
- [Introdução](#introdução)
- [Testes Unitários](#testes-unitários)
- [Testes de Integração](#testes-de-integração)
- [Testes de Microserviços](#testes-de-microserviços)
- [Resumo Geral dos Testes](#resumo-geral-dos-testes)
- [Anexos](#anexos)

---

## Introdução
Os testes são uma parte essencial do desenvolvimento de software, garantindo que o sistema funcione conforme o esperado. Este documento descreve os testes funcionais realizados no sistema, incluindo os casos de teste, os resultados esperados e os resultados obtidos.

### Objetivo
O objetivo principal dos testes funcionais é validar que o sistema atende aos requisitos especificados no documento de requisitos e que todas as funcionalidades estão operando corretamente.

### Escopo dos Testes
- **Testes Unitários:** Validação de componentes individuais isoladamente
- **Testes de Integração:** Verificação da interação entre módulos do sistema
- **Testes de Microserviços:** Garantia de funcionamento correto dos serviços em ambiente local

---

## Testes Unitários
Os testes unitários foram desenvolvidos para verificar o funcionamento correto de componentes individuais do sistema. Cada unidade foi testada isoladamente usando mocks para eliminar dependências externas como bancos de dados, garantindo que cada parte do código funcione conforme o esperado.

### TU-1: Visualização de Eventos (RF1)
- **Microsserviço:** Events
- **Endpoint:** `GET /events`
- **Arquivo:** `apps/backend/events/tests/events_controller_test.go`

**Descrição:**
Para atender ao RF1, o microsserviço events expõe um endpoint GET /events, cuja lógica de listagem é gerenciada pela função `ListAllEvent` dentro do `EventController`. Esta função serve como porta de entrada para visualização de toda a lista de eventos.

#### Casos de Teste

**CT-EVENTS-001: Listagem de Eventos com Sucesso**
- Objetivo: Verificar se o sistema retorna corretamente a lista de eventos cadastrados.
- Preparação:
  - Banco de dados contendo dois eventos:
    - Evento 1: Id="1", Name="Teste Event 1", Description="Description 1"
    - Evento 2: Id="2", Name="Teste Event 2", Description="Description 2"
- Configuração Inicial:
  - EventController inicializado com MockEventUseCase
  - Mock configurado para retornar lista com os dois eventos e error: nil
- Passos de Execução:
  - Executar requisição `GET /events`
- Resultados Esperados:
  - Código HTTP: `200 OK`
  - Corpo da resposta:

```json
[
  {
    "Id": "1",
    "Name": "Teste Event 1",
    "Description": "Description 1",
    "Event_Date": "0001-01-01T00:00:00Z",
    "Image_URL": "",
    "Genre": "",
    "Location": {
      "Street": "",
      "City": "",
      "State": "",
      "Zip_Code": ""
    },
    "Organizer": {
      "Name": "",
      "Contact_Email": ""
    },
    "Tickets": null
  },
  {
    "Id": "2",
    "Name": "Teste Event 2",
    "Description": "Description 2",
    "Event_Date": "0001-01-01T00:00:00Z",
    "Image_URL": "",
    "Genre": "",
    "Location": {
      "Street": "",
      "City": "",
      "State": "",
      "Zip_Code": ""
    },
    "Organizer": {
      "Name": "",
      "Contact_Email": ""
    },
    "Tickets": null
  }
]
```

**CT-EVENTS-002: Erro ao Listar Eventos**
- Objetivo: Verificar o tratamento de erro na camada de negócios ao listar eventos.
- Preparação:
  - Sistema em estado de falha na camada Usecase/Repository
- Configuração Inicial:
  - EventController inicializado com MockEventUseCase
  - Mock configurado para retornar erro "erro ao buscar eventos" e lista nula
- Passos de Execução:
  - Executar requisição `GET /events`
- Resultados Esperados:
  - Código HTTP: `500 Internal Server Error`
  - Corpo da resposta:

```json
{
  "error": "erro ao buscar eventos"
}
```

**CT-EVENTS-003: Listagem Vazia**
- Objetivo: Verificar comportamento quando não há eventos cadastrados.
- Preparação:
  - Banco de dados vazio (sem eventos cadastrados)
- Configuração Inicial:
  - EventController inicializado com MockEventUseCase
  - Mock configurado para retornar lista vazia e error: nil
- Passos de Execução:
  - Executar requisição `GET /events`
- Resultados Esperados:
  - Código HTTP: `200 OK`
  - Corpo da resposta:

```json
[]
```

#### Execução dos Testes
- Localização: `apps/backend/events/tests/events_controller_test.go`
- Comandos de Execução:

```bash
cd apps/backend/events/tests
go test -v
```

- Resultado Esperado:
```
=== RUN   TestListAllEvent_Success
--- PASS: TestListAllEvent_Success (0.00s)
=== RUN   TestListAllEvent_Error
--- PASS: TestListAllEvent_Error (0.00s)
=== RUN   TestListAllEvent_EmptyList
--- PASS: TestListAllEvent_EmptyList (0.00s)
PASS
ok      events/tests    0.250s
```
- Resultado Obtido:
✅ Todos os testes passaram conforme esperado.

![Testes unitários Visualizar eventos](assets/testes_backend/printTestsUnitarListAllEvents.jpg)
<sub>Figura 1 - Testes Unitários: Visualizar Eventos</sub>

---

### TU-2: Comprar Ingressos (RF2)
- **Microsserviço:** Tickets
- **Arquivo:** `apps/backend/tickets/tests/unit_test_buy_tickets.go`

**Descrição:**
Verificar se a lógica de negócio da compra/reserva de ingressos funciona corretamente através de testes unitários com mocks, incluindo validação de disponibilidade, atualização de status e associação ao usuário.

#### Pré-condições
- Dependências Go instaladas (testify com mock support)
- Sem dependências externas (banco de dados, containers)

#### Procedimento de Teste
- Mock do repositório de ingressos com comportamentos esperados
- Testar reserva de ingresso com mock de ingresso disponível
- Verificar se o UseCase chama os métodos corretos do repositório
- Validar diferentes cenários de erro usando mocks
- Verificar se múltiplas reservas são tratadas corretamente

#### Resultados Esperados
- UseCase chama GetFirstAvailableTicket e UpdateTicketStatus corretamente
- Mocks são configurados e verificados adequadamente
- Diferentes cenários (sucesso, erro) são testados isoladamente
- Lógica de negócio funciona independente de infraestrutura

#### Execução
```bash
cd apps/backend/tickets
go test ./tests -run TestBuyTicket -v
```

---

### TU-3: Visualizar Ingressos (RF3)
- **Microsserviço:** Tickets
- **Arquivo:** `apps/backend/tickets/tests/unit_test_view_tickets.go`

**Descrição:**
Verificar se a lógica de visualização de ingressos funciona corretamente através de testes unitários com mocks, incluindo filtros por usuário, evento e ID específico.

#### Pré-condições
- Dependências Go instaladas (testify com mock support)
- Sem dependências externas (banco de dados, containers)

#### Procedimento de Teste
- Mock do repositório com dados simulados de ingressos
- Testar busca por ID de usuário usando mocks
- Testar busca por ID de evento usando mocks
- Testar busca por ID específico usando mocks
- Verificar se UseCase chama métodos corretos do repositório

#### Resultados Esperados
- UseCase chama GetTicketsByUserID, GetTicketsByEventID corretamente
- Mocks retornam dados esperados para cada cenário
- Filtros funcionam isoladamente da implementação do repositório
- Lógica de agregação é testada com dados controlados

#### Execução
```bash
cd apps/backend/tickets
go test ./tests -run TestViewTickets -v
```

---

### TU-4: Autenticação (RF4)
- **Microsserviço:** Auth
- **Arquivo:** `apps/backend/auth/service/tests/unit_test_authentication.py`

**Descrição:**
Verificar se a lógica de autenticação funciona corretamente através de testes unitários com mocks, incluindo validação de credenciais e geração de tokens JWT.

#### Pré-condições
- Dependências Python instaladas (pytest, unittest.mock)
- Sem dependências externas (banco de dados)

#### Procedimento de Teste
- Mock do UserService e funções de criação de token
- Testar autenticação com usuários mockados (regular, admin)
- Testar falhas com mocks de usuário inexistente ou senha incorreta
- Verificar se AuthService chama métodos corretos
- Validar estrutura dos tokens gerados pelos mocks

#### Resultados Esperados
- AuthService chama get_user_by_email e create_access_token corretamente
- Mocks simulam diferentes cenários de forma isolada
- Validação de senha é testada independente da implementação
- Lógica de autenticação funciona sem dependências externas

#### Execução
```bash
cd apps/backend/auth/service
python -m pytest tests/unit_test_authentication.py -v
```

---

### TU-5: Escolher Tipo de Ingresso (RF7)
- **Microsserviço:** Tickets
- **Arquivo:** `apps/backend/tickets/tests/unit_test_choose_ticket_type.go`

**Descrição:**
Verificar se a lógica de escolha de tipos de ingresso funciona corretamente através de testes unitários com mocks, incluindo agregação de tipos e controle de inventário.

#### Pré-condições
- Dependências Go instaladas (testify com mock support)
- Sem dependências externas (banco de dados, containers)

#### Procedimento de Teste
- Mock do repositório com tipos de ingresso simulados
- Testar GetTicketTypesByEventID com dados mockados
- Testar reserva por tipo específico usando mocks
- Verificar se UseCase chama métodos corretos do repositório
- Simular cenários de inventário através de mocks

#### Resultados Esperados
- UseCase chama GetTicketTypesByEventID e ReserveTicket corretamente
- Mocks simulam agregação de tipos adequadamente
- Lógica de reserva por tipo funciona independente do repositório
- Controle de inventário é testado com dados controlados

#### Execução
```bash
cd apps/backend/tickets
go test ./tests -run TestChoose -v
```

---

### TU-6: Cadastrar Usuário (RF8)
- **Microsserviço:** Auth
- **Arquivo:** `apps/backend/auth/service/tests/unit_test_user_registration.py`

**Descrição:**
Verificar se a lógica de cadastro de usuários funciona corretamente através de testes unitários com mocks, incluindo validações de dados e diferentes tipos de usuário.

#### Pré-condições
- Dependências Python instaladas (pytest, unittest.mock)
- Sem dependências externas (banco de dados)

#### Procedimento de Teste
- Mock do UserService e operações de banco de dados
- Testar criação com diferentes configurações usando mocks
- Simular validações de email/CPF duplicados via mocks
- Testar validação Pydantic para formatos de email
- Verificar se UserService chama métodos corretos

#### Resultados Esperados
- UserService chama get_user_by_email e get_user_by_cpf corretamente
- Mocks simulam diferentes cenários de validação
- Lógica de hash de senha é testada isoladamente
- Validação funciona independente da implementação do banco

#### Execução
```bash
cd apps/backend/auth/service
python -m pytest tests/unit_test_user_registration.py -v
```

---

### TU-7: Enviar Ingresso por E-mail (RF9)
- **Serviço:** Lambda (AWS)
- **Arquivo:** `apps/terraform/lambda_terraform/tests/test_lambda_handler.py`

**Descrição:**
Garantir que a função Lambda processe corretamente as mensagens recebidas da fila SQS, formate os dados e lide com cenários de sucesso e falha, isolando a lógica da função de serviços externos como o SendGrid através do uso de mocks.

#### Preparação
- **Requisitos:**
  - Python 3.8 ou superior instalado
  - Instalação de dependências:

```bash
pip install pytest pytest-mock
```

- Estrutura de diretórios: `apps/terraform/lambda_terraform/`
- Arquivo sqs.json em `apps/terraform/lambda_terraform/tests/`:

```json
{
  "customerId": 6969,
  "amount": 30035,
  "currency": "brl",
  "receiptEmail": "igor.oliveira@sou.inteli.edu.br"
}
```

#### Casos de Teste

**CT-LAMBDA-001: Processamento Válido**
- Objetivo: Validar processamento de mensagem SQS válida com envio bem-sucedido.
- Configuração:
  - Mock do SendGrid configurado para responder com sucesso
  - Mensagem SQS válida do arquivo sqs.json
- Resultado Esperado:
  - Código HTTP: `200`
  - Corpo da resposta:

```json
{
  "message": "Email sent successfully"
}
```

**CT-LAMBDA-002: JSON Inválido**
- Objetivo: Verificar tratamento de dados corrompidos.
- Configuração:
  - Mensagem SQS com corpo: "invalid json data"
- Resultado Esperado:
  - Código HTTP: `400`
  - Corpo da resposta:

```json
{
  "error": "Invalid JSON format in SQS message"
}
```

**CT-LAMBDA-003: Moeda Diferente**
- Objetivo: Validar formatação monetária para diferentes moedas.
- Configuração:
  - Mensagem com currency: "usd" e amount: 30035
- Resultado Esperado:
  - Código HTTP: `200`
  - Corpo da resposta:

```json
{
  "message": "Email sent successfully",
  "recipient": "test@example.com",
  "amount": "$ 300.35"
}
```

**CT-LAMBDA-004: Erro na API Externa**
- Objetivo: Validar tratamento de falhas em serviços externos.
- Configuração:
  - Mock do SendGrid configurado para lançar Exception("SendGrid API Error")
- Resultado Esperado:
  - Código HTTP: `500`
  - Corpo da resposta:

```json
{
  "error": "Failed to send email: SendGrid API Error"
}
```

#### Execução dos Testes
- Localização: `apps/terraform/lambda_terraform/`
- Comandos de Execução:

```bash
cd apps/terraform/lambda_terraform
pytest -v tests/test_lambda_handler.py
```

- Resultado Esperado:
```
============================= test session starts ==============================
collected 4 items

tests/test_lambda_handler.py ....                                        [100%]

============================== 4 passed in ...s ===============================
```
- Resultado Obtido:
✅ Todos os 4 testes passaram conforme esperado.

![Testes unitários Lambda](assets/testes_backend/printTestsUntariosLambdaMaisAtualizados.jpg)
<sub>Figura 2 - Testes Unitários: Lambda (Envio de E-mail)</sub>

---

## Testes de Integração
Os testes de integração foram realizados para garantir que diferentes módulos do sistema funcionem corretamente quando integrados. Esses testes verificam a interação entre componentes e a troca de dados entre eles.

### Tipos de Testes de Integração
- Integração com Banco de Dados: Verifica comunicação correta com o banco de dados (operações CRUD)
- Integração Front-Backend: Garante interação adequada entre interface e servidor

### Instruções Gerais de Execução
- **Testes em Go (Tickets):**

```bash
# Requer Docker em execução (testcontainers)
go test ./... -v
```

- **Testes em Python (Auth):**

```bash
# Requer PostgreSQL na porta 5433
# Usuário: testuser, Senha: testpass, Banco: testdb
pip install -r requirements.txt
python ./tests/run_auth_integration_tests.py
```

- **Testes em React (Frontend):**

```bash
# Requer backend rodando localmente
npm install
npm test
```

---

### TI-1: Reserva para Compra de Ingressos (RF2)
- **Microsserviço:** Tickets
- **Arquivo:** `apps/backend/tickets/tests/integration_test.go`

**Descrição:**
Verificar se o sistema permite a criação de múltiplos tickets para um evento e possibilita a reserva de ingressos, garantindo que o status e a disponibilidade sejam atualizados corretamente.

#### Pré-condições
- Docker instalado e em execução
- PostgreSQL acessível via container
- Modelo Ticket migrado no banco de testes

#### Procedimento de Teste
- Criar 3 ingressos do tipo VIP para um evento
- Reservar 1 ingresso para um usuário
- Consultar o ingresso reservado e verificar:
  - Status alterado para reserved
  - Campo UserID associado corretamente
- Verificar 2 ingressos restantes disponíveis

#### Resultados Esperados
- Criação de 3 ingressos do mesmo tipo
- Reserva de 1 ingresso com status reserved
- Associação correta do UserID
- Contagem de 2 ingressos disponíveis restantes

#### Execução e Resultado
- Saída Esperada:
```
=== RUN   TestReserveTicketIntegration
--- PASS: TestReserveTicketIntegration (2.34s)
PASS
ok      tickets/tests   2.482s
```
- Saída Obtida:
```
--- PASS: TestReserveTicketIntegration (3.38s)
PASS
ok      tickets/tests   3.997s
```
✅ Status: Aprovado

---

### TI-2: Autenticação (RF4)
- **Microsserviço:** Auth
- **Arquivo:** `apps/backend/auth/service/tests/run_auth_integration_tests.py`

**Descrição:**
Verificar se o sistema realiza corretamente a autenticação de usuários, retornando tokens válidos e respeitando condições de erro (senha incorreta, usuário inativo, usuário inexistente).

#### Pré-condições
- Docker instalado e em execução
- Banco de dados de teste configurado
- Tabelas users e user_addresses inicializadas via init-test.sql

#### Procedimento de Teste
- Criar usuários de teste (regular, admin, inativo, múltiplos)
- Realizar tentativas de autenticação com:
  - Usuário regular válido
  - Usuário administrador válido
  - Senha incorreta
  - Usuário inexistente
  - Usuário inativo
  - Vários usuários em sequência
  - E-mail com case diferente
- Validar estrutura do token JWT retornado
- Testar autenticações simultâneas

#### Resultados Esperados
- Usuários válidos autenticados com tokens JWT válidos
- Falhas esperadas para usuários inexistentes, inativos ou senha incorreta
- Tokens contendo campos obrigatórios: access_token, token_type, user_id, is_admin, full_name, email
- Comportamento consistente em autenticações simultâneas

#### Casos de Teste Executados
| Caso de Teste | Descrição | Status |
|---------------|-----------|--------|
| test_authenticate_regular_user_success | Autenticação de usuário regular | ✅ PASSED |
| test_authenticate_admin_user_success | Autenticação de administrador | ✅ PASSED |
| test_authenticate_wrong_password | Senha incorreta | ✅ PASSED |
| test_authenticate_user_not_found | Usuário inexistente | ✅ PASSED |
| test_authenticate_inactive_user | Usuário inativo | ✅ PASSED |
| test_authenticate_multiple_users | Múltiplos usuários | ✅ PASSED |
| test_authenticate_case_sensitive_email | Email case-sensitive | ✅ PASSED |
| test_token_structure_validation | Validação da estrutura do token | ✅ PASSED |
| test_concurrent_authentications | Autenticações simultâneas | ✅ PASSED |

#### Resultado
✅ Status: Todos os 9 testes passaram conforme esperado

Exemplo de Saída:
```
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_regular_user_success 
✅ Conexão com PostgreSQL estabelecida
✅ Usando tabelas do init-test.sql
✅ Usuário criado: regular@test.com (Admin: False, Ativo: True)
   Nome completo: João da Silva
✅ Usuário regular autenticado com sucesso!
PASSED
```

---

### TI-3: Pesquisa de Eventos (RF5)
- **Aplicação:** Frontend
- **Arquivo:** `apps/frontend/src/pages/event/EventsPage.integration.test.tsx`

**Descrição:**
Verificar se a funcionalidade de pesquisa de eventos está corretamente integrada ao backend, permitindo buscar eventos por nome e exibi-los na interface.

#### Pré-condições
- Backend em execução e acessível
- Banco de dados com eventos cadastrados
- Frontend configurado com acesso ao backend

#### Procedimento de Teste
- Acessar a tela de listagem de eventos
- Digitar o termo "Show" no campo de busca
- Acionar o botão de busca
- Verificar se os resultados são retornados do backend e exibidos

#### Resultados Esperados
- Campo de busca dispara requisição ao backend
- Eventos correspondentes ao termo são exibidos
- Apenas eventos relacionados ao termo aparecem

#### Execução e Resultado
- Saída Esperada:
```
PASS  src/pages/EventsPage.test.js
  Integração real: Pesquisa de eventos (RF5)
    ✓ deve buscar e exibir eventos do backend real (124ms)
```
- Saída Obtida:
```
Integração real: Pesquisa de eventos (RF5)
  ✓ deve buscar e exibir eventos do backend real (138ms)
```
✅ Status: Aprovado

---

### TI-4: Filtrar por Tipo de Evento (RF6)
- **Aplicação:** Frontend
- **Arquivo:** `apps/frontend/src/pages/event/EventsPage.integration.test.tsx`

**Descrição:**
Verificar se a funcionalidade de filtro por tipo de evento está corretamente integrada ao backend, exibindo apenas os eventos do tipo selecionado.

#### Pré-condições
- Backend em execução e acessível
- Banco de dados com eventos de diferentes tipos (Teatro, Show, Esporte)
- Frontend configurado com acesso ao backend

#### Procedimento de Teste
- Acessar a tela de listagem de eventos
- Selecionar no filtro de tipos a opção "Teatro"
- Aguardar atualização dos resultados
- Verificar que apenas eventos do tipo "Teatro" são listados

#### Resultados Esperados
- Filtro dispara requisição ao backend
- Apenas eventos do tipo selecionado são retornados
- Eventos de outros tipos não aparecem

#### Execução e Resultado
- Saída Esperada:
```
PASS  src/pages/EventsPage.test.js
  Integração real: Filtrar por tipo de evento (RF6)
    ✓ deve filtrar eventos por tipo usando o backend real (101ms)
```
- Saída Obtida:
```
Integração real: Filtrar por tipo de evento (RF6)
  ✓ deve filtrar eventos por tipo usando o backend real (115ms)
```
✅ Status: Aprovado

---

## Testes de Microserviços
Os testes de microserviços foram realizados para garantir que os serviços funcionem corretamente em ambiente local. Esses testes incluem a verificação de endpoints de saúde (health checks) e a disponibilidade dos serviços.

### Pré-requisitos
- Microserviços rodando na EC2
- Acesso SSH à instância EC2
- Portas dos serviços devidamente liberadas

### Instruções de Execução
- Conectar via SSH na instância EC2:

```bash
ssh -i sua-chave.pem ubuntu@<EC2_PUBLIC_IP>
```

- Criar o script de teste:

Crie o arquivo `test_microservices.sh` com o conteúdo abaixo:

```bash
#!/bin/bash

# Lista de serviços e portas
declare -A services=(
  ["Auth"]=8084
  ["Booking"]=8002
  ["Events"]=8000
  ["Payment"]=9000
  ["Tickets"]=8001
)

echo "=== Testes de Microserviços (localhost) ==="
for service in "${!services[@]}"; do
  port=${services[$service]}
  echo -e "\n🔎 Testando $service (porta $port)..."

  response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port/health || echo "000")

  if [ "$response" == "200" ]; then
    echo "✅ $service está rodando e respondeu com HTTP 200"
  else
    echo "❌ Falha ao conectar no $service (porta $port). Código HTTP: $response"
  fi

done
```

- Executar os testes:

```bash
chmod +x test_microservices.sh
./test_microservices.sh
```

---

### TM-1: Microserviço Auth
- **Porta:** 8084
- **Endpoint:** `/health`
- **Descrição:** Verificar se o microserviço Auth está ativo e responde corretamente ao endpoint de saúde.
- **Procedimento de Teste:**
  - Enviar requisição HTTP para `http://localhost:8084/health`
  - Verificar se o retorno é `200 OK`
- **Resultado Esperado:** Microserviço responde com HTTP 200 indicando que está ativo

### TM-2: Microserviço Booking
- **Porta:** 8002
- **Endpoint:** `/health`
- **Descrição:** Verificar se o microserviço Booking está ativo e responde corretamente ao endpoint de saúde.
- **Procedimento de Teste:**
  - Enviar requisição HTTP para `http://localhost:8002/health`
  - Verificar se o retorno é `200 OK`
- **Resultado Esperado:** Microserviço responde com HTTP 200 indicando que está ativo

### TM-3: Microserviço Events
- **Porta:** 8000
- **Endpoint:** `/health`
- **Descrição:** Verificar se o microserviço Events está ativo e responde corretamente ao endpoint de saúde.
- **Procedimento de Teste:**
  - Enviar requisição HTTP para `http://localhost:8000/health`
  - Verificar se o retorno é `200 OK`
- **Resultado Esperado:** Microserviço responde com HTTP 200 indicando que está ativo

### TM-4: Microserviço Payment
- **Porta:** 9000
- **Endpoint:** `/health`
- **Descrição:** Verificar se o microserviço Payment está ativo e responde corretamente ao endpoint de saúde.
- **Procedimento de Teste:**
  - Enviar requisição HTTP para `http://localhost:9000/health`
  - Verificar se o retorno é `200 OK`
- **Resultado Esperado:** Microserviço responde com HTTP 200 indicando que está ativo

### TM-5: Microserviço Tickets
- **Porta:** 8001
- **Endpoint:** `/health`
- **Descrição:** Verificar se o microserviço Tickets está ativo e responde corretamente ao endpoint de saúde.
- **Procedimento de Teste:**
  - Enviar requisição HTTP para `http://localhost:8001/health`
  - Verificar se o retorno é `200 OK`
- **Resultado Esperado:** Microserviço responde com HTTP 200 indicando que está ativo

#### Resultado Consolidado dos Testes de Microserviços
Ao executar o script completo, a saída esperada no terminal é:

```
=== Testes de Microserviços (localhost) ===

🔎 Testando Auth (porta 8084)...
✅ Auth está rodando e respondeu com HTTP 200
🔎 Testando Booking (porta 8002)...
✅ Booking está rodando e respondeu com HTTP 200
🔎 Testando Events (porta 8000)...
✅ Events está rodando e respondeu com HTTP 200
🔎 Testando Payment (porta 9000)...
✅ Payment está rodando e respondeu com HTTP 200
🔎 Testando Tickets (porta 8001)...
✅ Tickets está rodando e respondeu com HTTP 200
```

#### Resumo dos Resultados

| Microserviço | Porta | Status | Código HTTP |
|--------------|-------|--------|-------------|
| Auth         | 8084  | ✅ Ativo | 200         |
| Booking      | 8002  | ✅ Ativo | 200         |
| Events       | 8000  | ✅ Ativo | 200         |
| Payment      | 9000  | ✅ Ativo | 200         |
| Tickets      | 8001  | ✅ Ativo | 200         |

✅ **Status Geral:** Todos os 5 microserviços estão funcionando corretamente

---

## Resumo Geral dos Testes

### Visão Geral
Este documento apresentou a documentação completa dos testes funcionais realizados no sistema, cobrindo três modalidades principais de teste: unitários, integração e microserviços.

### Cobertura de Testes por Requisito Funcional

| RF  | Requisito                 | Tipo de Teste           | Status |
|-----|---------------------------|-------------------------|--------|
| RF1 | Visualização de eventos   | Unitário                | ✅     |
| RF2 | Comprar ingressos         | Unitário + Integração   | ✅     |
| RF3 | Visualizar ingressos      | Unitário                | ✅     |
| RF4 | Autenticação              | Unitário + Integração   | ✅     |
| RF5 | Pesquisa de eventos       | Integração              | ✅     |
| RF6 | Filtrar por tipo de evento| Integração              | ✅     |
| RF7 | Escolher tipo de ingresso | Unitário                | ✅     |
| RF8 | Cadastrar usuário         | Unitário                | ✅     |
| RF9 | Enviar ingresso por e-mail| Unitário                | ✅     |

### Estatísticas de Testes

#### Testes Unitários
- **Total de testes implementados:** 7
- **Casos de teste documentados:** 15+
- **Taxa de sucesso:** 100%
- **Tecnologias utilizadas:**
  - Go (testify/mock)
  - Python (pytest, unittest.mock)

#### Testes de Integração
- **Total de testes implementados:** 4
- **Cobertura:** Backend (Go, Python) + Frontend (React)
- **Taxa de sucesso:** 100%
- **Tecnologias utilizadas:**
  - Go (testcontainers)
  - Python (pytest com PostgreSQL)
  - React (Jest + React Testing Library)

#### Testes de Microserviços
- **Total de serviços testados:** 5
- **Portas monitoradas:** 8000, 8001, 8002, 8084, 9000
- **Taxa de disponibilidade:** 100%
- **Método de teste:** Health checks via curl

### Metodologia de Testes

#### Isolamento de Dependências
Todos os testes unitários foram desenvolvidos utilizando **mocks** para:
- Eliminar dependências externas (bancos de dados, APIs)
- Garantir testes rápidos e determinísticos
- Focar na lógica de negócio isoladamente
- Permitir testes de cenários de erro controlados

#### Ambiente de Testes de Integração
- **Go:** Testcontainers para PostgreSQL temporário
- **Python:** Banco PostgreSQL dedicado para testes
- **React:** Chamadas reais ao backend em execução

#### Validação de Microserviços
- Testes realizados em ambiente EC2
- Verificação de health checks em localhost
- Validação de disponibilidade de todos os serviços

### Conclusões

1. **Cobertura Completa:** Todos os requisitos funcionais principais foram validados através de testes automatizados
2. **Qualidade do Código:** A utilização de mocks e testcontainers garante que os testes sejam:
   - Rápidos
   - Confiáveis
   - Reproduzíveis
   - Independentes
3. **Integração Validada:** Os testes de integração confirmam que:
   - Frontend e backend comunicam corretamente
   - Banco de dados opera conforme esperado
   - Diferentes módulos interagem adequadamente
4. **Disponibilidade dos Serviços:** Todos os microserviços estão operacionais e respondendo adequadamente aos health checks

### Recomendações

1. **Manutenção Contínua:** Executar os testes regularmente durante o desenvolvimento
2. **Expansão da Cobertura:** Adicionar testes para novos requisitos conforme o sistema evolui
3. **Monitoramento:** Implementar alertas baseados nos health checks dos microserviços
4. **Documentação:** Manter este documento atualizado com novos testes implementados

---

## Anexos

### Estrutura de Diretórios dos Testes
```
apps/
├── backend/
│   ├── auth/
│   │   └── service/
│   │       └── tests/
│   │           ├── unit_test_authentication.py
│   │           ├── unit_test_user_registration.py
│   │           └── run_auth_integration_tests.py
│   ├── events/
│   │   └── tests/
│   │       └── events_controller_test.go
│   ├── tickets/
│   │   └── tests/
│   │       ├── unit_test_buy_tickets.go
│   │       ├── unit_test_view_tickets.go
│   │       ├── unit_test_choose_ticket_type.go
│   │       └── integration_test.go
│   └── booking/
├── frontend/
│   └── src/
│       └── pages/
│           └── event/
│               └── EventsPage.integration.test.tsx
└── terraform/
└── lambda_terraform/
└── tests/
├── test_lambda_handler.py
└── sqs.json
```

### Comandos de Execução Rápida

#### Executar todos os testes Go
```bash
cd apps/backend
go test ./... -v
```

#### Executar todos os testes Python
```bash
cd apps/backend/auth/service
python -m pytest tests/ -v
```

#### Executar testes do frontend
```bash
cd apps/frontend
npm test
```

#### Executar testes de microserviços (na EC2)
```bash
ssh -i sua-chave.pem ubuntu@<EC2_PUBLIC_IP>
./test_microserviços.sh
```

---
