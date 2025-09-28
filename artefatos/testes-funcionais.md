# Testes Funcionais do Sistema

Os testes são uma parte essencial do desenvolvimento de software, garantindo que o sistema funcione conforme o esperado. Este documento descreve os testes funcionais realizados no sistema, incluindo os casos de teste, os resultados esperados e os resultados obtidos.

O objetivo principal dos testes funcionais é validar que o sistema atende aos requisitos especificados e que todas as funcionalidades estão operando corretamente, confome o [documento de requisitos](requisitos.md).

## Testes unitários

Os testes unitários foram desenvolvidos para verificar o funcionamento correto de componentes individuais do sistema. Cada unidade foi testada isoladamente usando **mocks** para eliminar dependências externas como bancos de dados, garantindo que cada parte do código funcione conforme o esperado. Todos os testes utilizam mocks inline para simular dependências e focar apenas na lógica de negócio da unidade sendo testada.

### Teste unitário 1: Visualização de eventos (RF1)

<!-- Descrição do teste unitário 1 -->

### Teste unitário 2: Comprar ingressos (RF2)

Caminho do arquivo do teste: `apps\backend\tickets\tests\unit_test_buy_tickets.go`

#### Objetivo
Verificar se a lógica de negócio da compra/reserva de ingressos funciona corretamente através de testes unitários com mocks, incluindo validação de disponibilidade, atualização de status e associação ao usuário.

#### Pré-condições
- Dependências Go instaladas (testify com mock support)
- Sem dependências externas (banco de dados, containers)

#### Procedimento de Teste
1. Mock do repositório de ingressos com comportamentos esperados
2. Testar reserva de ingresso com mock de ingresso disponível
3. Verificar se o UseCase chama os métodos corretos do repositório
4. Validar diferentes cenários de erro usando mocks
5. Verificar se múltiplas reservas são tratadas corretamente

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

### Teste unitário 3: Visualizar ingressos (RF3)

Caminho do arquivo do teste: `apps\backend\tickets\tests\unit_test_view_tickets.go`

#### Objetivo
Verificar se a lógica de visualização de ingressos funciona corretamente através de testes unitários com mocks, incluindo filtros por usuário, evento e ID específico.

#### Pré-condições
- Dependências Go instaladas (testify com mock support)
- Sem dependências externas (banco de dados, containers)

#### Procedimento de Teste
1. Mock do repositório com dados simulados de ingressos
2. Testar busca por ID de usuário usando mocks
3. Testar busca por ID de evento usando mocks
4. Testar busca por ID específico usando mocks
5. Verificar se UseCase chama métodos corretos do repositório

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

### Teste unitário 4: Autenticação (RF4)

Caminho do arquivo do teste: `apps\backend\auth\service\tests\unit_test_authentication.py`

#### Objetivo
Verificar se a lógica de autenticação funciona corretamente através de testes unitários com mocks, incluindo validação de credenciais e geração de tokens JWT.

#### Pré-condições
- Dependências Python instaladas (pytest, unittest.mock)
- Sem dependências externas (banco de dados)

#### Procedimento de Teste
1. Mock do UserService e funções de criação de token
2. Testar autenticação com usuários mockados (regular, admin)
3. Testar falhas com mocks de usuário inexistente ou senha incorreta
4. Verificar se AuthService chama métodos corretos
5. Validar estrutura dos tokens gerados pelos mocks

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

### Teste unitário 5: Escolher tipo de ingresso (RF7)

Caminho do arquivo do teste: `apps\backend\tickets\tests\unit_test_choose_ticket_type.go`

#### Objetivo
Verificar se a lógica de escolha de tipos de ingresso funciona corretamente através de testes unitários com mocks, incluindo agregação de tipos e controle de inventário.

#### Pré-condições
- Dependências Go instaladas (testify com mock support)
- Sem dependências externas (banco de dados, containers)

#### Procedimento de Teste
1. Mock do repositório com tipos de ingresso simulados
2. Testar GetTicketTypesByEventID com dados mockados
3. Testar reserva por tipo específico usando mocks
4. Verificar se UseCase chama métodos corretos do repositório
5. Simular cenários de inventário através de mocks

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

### Teste unitário 6: Cadastrar usuário (RF8)

Caminho do arquivo do teste: `apps\backend\auth\service\tests\unit_test_user_registration.py`

#### Objetivo
Verificar se a lógica de cadastro de usuários funciona corretamente através de testes unitários com mocks, incluindo validações de dados e diferentes tipos de usuário.

#### Pré-condições
- Dependências Python instaladas (pytest, unittest.mock)
- Sem dependências externas (banco de dados)

#### Procedimento de Teste
1. Mock do UserService e operações de banco de dados
2. Testar criação com diferentes configurações usando mocks
3. Simular validações de email/CPF duplicados via mocks
4. Testar validação Pydantic para formatos de email
5. Verificar se UserService chama métodos corretos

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



