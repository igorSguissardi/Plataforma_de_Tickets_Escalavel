# Testes Funcionais do Sistema

Os testes são uma parte essencial do desenvolvimento de software, garantindo que o sistema funcione conforme o esperado. Este documento descreve os testes funcionais realizados no sistema, incluindo os casos de teste, os resultados esperados e os resultados obtidos.

O objetivo principal dos testes funcionais é validar que o sistema atende aos requisitos especificados e que todas as funcionalidades estão operando corretamente, confome o [documento de requisitos](requisitos.md).

## Testes unitários

Os testes unitários foram desenvolvidos para verificar o funcionamento correto de componentes individuais do sistema. Cada unidade foi testada isoladamente para garantir que cada parte do código funcione conforme o esperado.

### Teste unitário 1: Visualização de eventos (RF1)

<!-- Descrição do teste unitário 1 -->

### Teste unitário 2: Comprar ingressos (RF2)

Caminho do arquivo do teste: `apps\backend\tickets\tests\unit_test_buy_tickets.go`

#### Objetivo
Verificar se o sistema permite a compra/reserva de ingressos corretamente, incluindo validação de disponibilidade, atualização de status e associação ao usuário.

#### Pré-condições
- Docker instalado e em execução
- Dependências Go instaladas (testify, testcontainers, gorm)

#### Procedimento de Teste
1. Criar ingressos disponíveis para um evento
2. Reservar ingresso para um usuário específico
3. Verificar se o ingresso foi reservado corretamente
4. Validar atualização do inventário após compra
5. Testar cenários de erro (ingressos esgotados)

#### Resultados Esperados
- Ingressos são reservados com sucesso quando disponíveis
- Status muda para "reserved" e UserID é associado
- Inventário é atualizado corretamente
- Erro retornado quando não há ingressos disponíveis

#### Execução
```bash
cd apps/backend/tickets
go test ./tests -run TestBuyTicket -v
```

### Teste unitário 3: Visualizar ingressos (RF3)

Caminho do arquivo do teste: `apps\backend\tickets\tests\unit_test_view_tickets.go`

#### Objetivo
Verificar se o sistema permite visualizar ingressos corretamente por usuário, evento ou ID específico, incluindo filtros e estados diferentes dos ingressos.

#### Pré-condições
- Docker instalado e em execução
- Dependências Go instaladas (testify, testcontainers, gorm)

#### Procedimento de Teste
1. Criar ingressos para diferentes eventos e usuários
2. Buscar ingressos por ID de usuário
3. Buscar ingressos por ID de evento
4. Buscar ingresso específico por ID
5. Verificar agregação de tipos de ingresso por evento

#### Resultados Esperados
- Ingressos são listados corretamente por usuário
- Ingressos são listados corretamente por evento
- Busca por ID retorna ingresso específico
- Tipos de ingresso são agregados sem duplicação

#### Execução
```bash
cd apps/backend/tickets
go test ./tests -run TestViewTickets -v
```

### Teste unitário 4: Autenticação (RF4)

Caminho do arquivo do teste: `apps\backend\auth\service\tests\unit_test_authentication.py`

#### Objetivo
Verificar se o sistema realiza autenticação de usuários corretamente, incluindo geração de tokens JWT, validação de credenciais e tratamento de diferentes cenários de erro.

#### Pré-condições
- PostgreSQL disponível (localhost:5432)
- Dependências Python instaladas (pytest, sqlalchemy, fastapi)

#### Procedimento de Teste
1. Criar usuários de teste (regular, admin, inativo)
2. Testar autenticação com credenciais válidas
3. Testar falhas com senha incorreta
4. Testar falhas com usuário inexistente ou inativo
5. Validar estrutura e conteúdo dos tokens JWT
6. Testar autenticações simultâneas

#### Resultados Esperados
- Usuários válidos são autenticados com sucesso
- Tokens JWT contêm todos os campos obrigatórios
- Falhas apropriadas para credenciais inválidas
- Comportamento consistente em autenticações simultâneas

#### Execução
```bash
cd apps/backend/auth/service
python -m pytest tests/unit_test_authentication.py -v
```

### Teste unitário 5: Escolher tipo de ingresso (RF7)

Caminho do arquivo do teste: `apps\backend\tickets\tests\unit_test_choose_ticket_type.go`

#### Objetivo
Verificar se o sistema permite escolher e reservar diferentes tipos de ingresso disponíveis para um evento, incluindo agregação de tipos e controle de inventário.

#### Pré-condições
- Docker instalado e em execução
- Dependências Go instaladas (testify, testcontainers, gorm)

#### Procedimento de Teste
1. Criar múltiplos tipos de ingresso para um evento
2. Listar tipos disponíveis (agregados por TicketTypeID)
3. Selecionar e reservar tipo específico
4. Verificar atualização do inventário por tipo
5. Testar cenários com tipos esgotados

#### Resultados Esperados
- Tipos de ingresso são listados sem duplicação
- Reserva funciona corretamente por tipo selecionado
- Inventário é atualizado por tipo de ingresso
- Tipos únicos mesmo com múltiplos ingressos

#### Execução
```bash
cd apps/backend/tickets
go test ./tests -run TestChoose -v
```

### Teste unitário 6: Cadastrar usuário (RF8)

Caminho do arquivo do teste: `apps\backend\auth\service\tests\unit_test_user_registration.py`

#### Objetivo
Verificar se o sistema permite registrar novos usuários corretamente, incluindo validações de dados, unicidade de email/CPF e diferentes tipos de usuário.

#### Pré-condições
- PostgreSQL disponível (localhost:5432)
- Dependências Python instaladas (pytest, sqlalchemy, fastapi)

#### Procedimento de Teste
1. Criar usuários com diferentes configurações (regular, admin, completo, mínimo)
2. Testar validações de email e CPF únicos
3. Testar diferentes formatos de email válidos/inválidos
4. Verificar hash de senhas e persistência de dados
5. Testar criação em lote e geração de IDs únicos

#### Resultados Esperados
- Usuários são criados com dados corretos
- Validações impedem duplicação de email/CPF
- Senhas são hasheadas adequadamente
- IDs únicos são gerados para cada usuário
- Estados padrão são aplicados corretamente

#### Execução
```bash
cd apps/backend/auth/service
python -m pytest tests/unit_test_user_registration.py -v
```

### Teste unitário 7: Enviar ingresso por e-mail (RF9)

<!-- Descrição do teste unitário 7 -->

## Testes de integração

Os testes de integração foram realizados para garantir que diferentes módulos do sistema funcionem corretamente quando integrados. Esses testes verificam a interação entre componentes e a troca de dados entre eles.

Dentro dessa modalidade, dois tipos de testes são ideiais para garantir a qualidade do sistema:

- **Teste de integração com o banco de dados**: Verifica se o sistema consegue se comunicar corretamente com o banco de dados, realizando operações como leitura, escrita, atualização e exclusão de dados. É importante enfatizar que os testes foram realizados em um banco de dados containerizado, garantindo um ambiente controlado e isolado para os testes. Apesar de o ideal ser a utilização de um banco real, como por exemplo o RDS da AWS, o grupo optou pelo container já que é como o banco se encontra atualmente, estando dentro da EC2 do backend.
- **Teste de integração front-backend**: Garante que a interface do usuário (frontend) interaja corretamente com o servidor (backend), assegurando que as requisições e respostas sejam tratadas adequadamente.

### Instruções para Execução

#### Testes em Go (Reserva de ingressos)
1. Certifique-se de ter o Docker instalado e em execução, pois os testes utilizam **testcontainers** para levantar um banco PostgreSQL temporário.  
2. Na raiz do projeto, execute:
   ```bash
   go test ./... -v
   ```
3. O container será iniciado automaticamente, os testes rodarão, e ao final o ambiente será limpo.

#### Testes em Python (Autenticação)
1. Certifique-se de ter o PostgreSQL disponível na porta **5433**, com usuário `testuser`, senha `testpass` e banco `testdb`.  
   Esse banco pode ser criado via Docker ou já existente em sua máquina.
2. Instale as dependências necessárias:
   ```bash
   pip install -r requirements.txt
   ```
3. Execute os testes com:
   ```bash
   python .\tests\run_auth_integration_tests.py
   ```

### Teste de integração 1: Reserva para compra de ingressos (RF2)

Caminho do arquivo do teste: `apps\backend\tickets\tests\integration_test.go`

#### Objetivo
Verificar se o sistema permite a criação de múltiplos tickets para um evento e possibilita a reserva de ingressos, garantindo que o status e a disponibilidade sejam atualizados corretamente.

#### Pré-condições
- Docker instalado e em execução.
- O banco de dados PostgreSQL deve estar acessível via container.
- O modelo `Ticket` deve estar migrado no banco de testes.

#### Procedimento de Teste
1. Criar três ingressos do tipo **VIP** para um evento existente.
2. Reservar um dos ingressos criados para um usuário.
3. Consultar o ingresso reservado e verificar:
   - Se o status foi alterado para `reserved`.
   - Se o campo `UserID` foi associado ao usuário que realizou a reserva.
4. Verificar que ainda restam dois ingressos disponíveis para o mesmo `TicketTypeID`.

#### Resultados Esperados
- Criação inicial de 3 ingressos do mesmo tipo.
- Reserva de 1 ingresso com alteração de status para `reserved`.
- Associação correta do `UserID`.
- Contagem de 2 ingressos restantes disponíveis.

**Saída esperada no terminal (exemplo):**
```bash
=== RUN   TestReserveTicketIntegration
--- PASS: TestReserveTicketIntegration (2.34s)
PASS
ok  	tickets/tests	2.482s
```

#### Resultado
Os testes funcionaram conforme o esperado, validando a funcionalidade de reserva de ingressos para a compra.

**Saída obtida no terminal:**
```bash
--- PASS: TestReserveTicketIntegration (3.38s)
PASS
ok      tickets/tests   3.997s
```

### Teste de integração 2: Autenticação (RF4)

Caminho do arquivo do teste: `apps\backend\auth\service\tests\run_auth_integration_tests.py`

#### Objetivo
Verificar se o sistema realiza corretamente a autenticação de usuários, retornando tokens válidos e respeitando condições de erro (senha incorreta, usuário inativo, usuário inexistente).

#### Pré-condições
- Docker instalado e em execução.
- Banco de dados de teste configurado e acessível.
- Tabelas `users` e `user_addresses` inicializadas via script `init-test.sql`.

#### Procedimento de Teste
1. Criar usuários de teste no banco (regular, administrador, inativo, múltiplos).
2. Realizar tentativas de autenticação com:
   - Usuário regular válido.
   - Usuário administrador válido.
   - Senha incorreta.
   - Usuário inexistente.
   - Usuário inativo.
   - Vários usuários diferentes em sequência.
   - E-mail com case diferente.
3. Validar a estrutura do token retornado (campos obrigatórios).
4. Testar autenticações simultâneas para verificar consistência dos dados.

#### Resultados Esperados
- Usuários válidos autenticados com sucesso, com tokens JWT válidos.
- Falhas esperadas ao tentar autenticar usuários inexistentes, inativos ou com senha incorreta.
- Tokens contendo todos os campos obrigatórios: `access_token`, `token_type`, `user_id`, `is_admin`, `full_name`, `email`.
- Comportamento consistente em múltiplas autenticações simultâneas.

**Saída esperada no terminal (exemplo):**
```bash
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_regular_user_success PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_admin_user_success PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_wrong_password PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_user_not_found PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_inactive_user PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_multiple_users PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_case_sensitive_email PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_token_structure_validation PASSED
tests/test_auth_integration.py::TestAuthServiceIntegration::test_concurrent_authentications PASSED
```

#### Resultado
Os testes funcionaram conforme o esperado, validando a funcionalidade de autenticação de usuários.

**Saída obtida no terminal:**
```bash
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_regular_user_success ✅ Conexão com PostgreSQL estabelecida
✅ Usando tabelas do init-test.sql
✅ Usuário criado: regular@test.com (Admin: False, Ativo: True)
   Nome completo: João da Silva
✅ Usuário regular autenticado com sucesso!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_admin_user_success ✅ Usuário criado: admin@test.com (Admin: True, At
ivo: True)
   Nome completo: Maria Administradora
✅ Usuário administrador autenticado com sucesso!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_wrong_password ✅ Usuário criado: user@test.com (Admin: False, Ativo:
 True)
   Nome completo: Test User
✅ Falha esperada com senha incorreta!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_user_not_found ✅ Falha esperada com usuário inexistente!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_inactive_user ✅ Usuário criado: inactive@test.com (Admin: False, Ati
vo: False)
   Nome completo: Test User
✅ Falha esperada com usuário inativo!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_multiple_users ✅ Usuário criado: user1@test.com (Admin: False, Ativo
: True)
   Nome completo: Usuário Um
✅ Usuário criado: user2@test.com (Admin: False, Ativo: True)
   Nome completo: Usuário Dois
✅ Usuário criado: admin@test.com (Admin: True, Ativo: True)
   Nome completo: Admin
✅ Múltiplos usuários autenticados com sucesso!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_authenticate_case_sensitive_email ✅ Usuário criado: test@example.com (Admin: Fals
e, Ativo: True)
   Nome completo: Test User
✅ Email case-sensitive funcionando corretamente!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_token_structure_validation ✅ Usuário criado: token@test.com (Admin: False, Ativo:
 True)
   Nome completo: Test User
✅ Estrutura do token validada!
PASSED
test_auth_integration.py::TestAuthServiceIntegration::test_concurrent_authentications ✅ Usuário criado: concurrent@test.com (Admin: False, A
tivo: True)
   Nome completo: Test User
Múltiplas autenticações realizadas: 3
Tokens únicos gerados: 1
Tokens idênticos - comportamento normal para JWT com mesmo payload
Autenticações simultâneas funcionando corretamente!
PASSED✅ Cleanup do banco realizado
```

### Teste de integração 3: Pesquisa de eventos (RF5)

<!-- Descrição do teste de integração 3 -->

### Teste de integração 4: Filtrar por tipo de evento (RF6)

<!-- Descrição do teste de integração 4 -->

## Testes de microserviços

Os testes de microserviços foram realizados para garantir que o deploy dos microserviços funcione corretamente. Esses testes incluem a verificação de endpoints e a verificação de saúde dos serviços.

Para realizar esses testes, é necessário que os microserviços estejam devidamente deployados na AWS, utilizando serviços como EC2, RDS e S3, conforme descrito no [documento de arquitetura](arquitetura-final.md).



