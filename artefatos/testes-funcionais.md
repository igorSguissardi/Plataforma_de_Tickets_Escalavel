# Testes Funcionais do Sistema

Os testes são uma parte essencial do desenvolvimento de software, garantindo que o sistema funcione conforme o esperado. Este documento descreve os testes funcionais realizados no sistema, incluindo os casos de teste, os resultados esperados e os resultados obtidos.

O objetivo principal dos testes funcionais é validar que o sistema atende aos requisitos especificados e que todas as funcionalidades estão operando corretamente, confome o [documento de requisitos](requisitos.md).

## Testes unitários

Os testes unitários foram desenvolvidos para verificar o funcionamento correto de componentes individuais do sistema. Cada unidade foi testada isoladamente usando **mocks** para eliminar dependências externas como bancos de dados, garantindo que cada parte do código funcione conforme o esperado. Todos os testes utilizam mocks inline para simular dependências e focar apenas na lógica de negócio da unidade sendo testada.

### Teste unitário 1: Visualização de eventos (RF1)

Para atender a este requisito, o microsserviço events expõe um endpoint GET /events, cuja lógica de listar os eventos é gerenciada pela função ListAllEvent dentro do EventController. Esta função serve como a porta de entrada para visualização de toda a lista de eventos. Portanto, testar a função ListAllEvent de forma unitária é a maneira mais direta de garantir que a base do Requisito Funcional 1 está implementada corretamente.

**Microsserviço:** events \
**Funcionalidade:** Listagem de todos os eventos cadastrados\
**Endpoint:** `GET /events`

#### Introdução

#### Caso de Teste 1: Listagem de Eventos com Sucesso

**ID do Teste:** CT-EVENTS-001\
**Título:** Listagem de eventos cadastrados com sucesso.

#### PREPARAÇÃO

O sistema deve estar em um estado onde existem eventos previamente cadastrados na base de dados. Para este teste, a base de dados (ou a camada de dados simulada) deve conter os seguintes registros:

1.  **Evento 1:**
    - `Id`: "1"
    - `Name`: "Teste Event 1"
    - `Description`: "Description 1"
2.  **Evento 2:**
    - `Id`: "2"
    - `Name`: "Teste Event 2"
    - `Description`: "Description 2"

#### CONFIGURAÇÃO INICIAL

O teste unitário inicializa o `EventController` injetando uma dependência simulada (`MockEventUseCase`). Essa simulação é configurada para replicar o cenário da seção de preparação, retornando a lista com os dois eventos descritos acima e um erro nulo (`error: nil`).

#### PASSOS PARA A EXECUÇÃO

1.  Executar uma requisição HTTP do tipo `GET` para o endpoint `/events`.

#### RESULTADOS ESPERADOS

1.  O código de status da resposta HTTP deve ser **200 (OK)**.
2.  O corpo da resposta (response body) deve ser um JSON contendo um array com exatamente os dois objetos de evento da seção de preparação. O JSON esperado é:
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

---

#### Caso de Teste 2: Erro ao Listar Eventos

**ID do Teste:** CT-EVENTS-002\
**Título:** Tratamento de erro na camada de negócios ao listar eventos.

#### PREPARAÇÃO

O sistema deve estar em um estado de falha, onde a camada de negócios ou de acesso a dados (Usecase/Repository) é incapaz de recuperar a lista de eventos, retornando um erro.

#### CONFIGURAÇÃO INICIAL

O teste unitário inicializa o `EventController` injetando uma dependência simulada (`MockEventUseCase`). Essa simulação é configurada para retornar um erro explícito, com a mensagem "erro ao buscar eventos", e uma lista nula de eventos.

#### PASSOS PARA A EXECUÇÃO

1.  Executar uma requisição HTTP do tipo `GET` para o endpoint `/events`.

#### RESULTADOS ESPERADOS

1.  O código de status da resposta HTTP deve ser **500 (Internal Server Error)**.
2.  O corpo da resposta deve ser um JSON contendo uma mensagem de erro clara. O JSON esperado é:
    ```json
    {
      "error": "erro ao buscar eventos"
    }
    ```

---

#### Caso de Teste 3: Listagem de Eventos com Retorno Vazio

**ID do Teste:** CT-EVENTS-003\
**Título:** Listagem de eventos quando não há nenhum evento cadastrado.

#### PREPARAÇÃO

O sistema deve estar em um estado onde não há nenhum evento cadastrado na base de dados.

#### CONFIGURAÇÃO INICIAL

O teste unitário inicializa o `EventController` injetando uma dependência simulada (`MockEventUseCase`). Essa simulação é configurada para retornar uma lista vazia (`[]dto.EventResponseDTO{}`) e um erro nulo (`error: nil`).

#### PASSOS PARA A EXECUÇÃO

1.  Executar uma requisição HTTP do tipo `GET` para o endpoint `/events`.

#### RESULTADOS ESPERADOS

1.  O código de status da resposta HTTP deve ser **200 (OK)**.
2.  O corpo da resposta deve ser um JSON contendo um array vazio. O JSON esperado é:
    ```json
    []
    ```

---

#### Execução dos Testes Automatizados

#### Localização do Código

O código-fonte dos testes automatizados está localizado no seguinte caminho do projeto:

`apps\backend\events\tests\events_controller_test.go`

#### Comandos para Execução

Para executar os testes, siga os seguintes passos:

1.  Abra um terminal ou prompt de comando.
2.  Navegue até o diretório do microsserviço onde os testes estão localizados:
    ```shell
    cd apps\backend\events\tests
    ```
3.  Execute o comando de teste do Go. A flag `-v` (verbose) é recomendada para visualizar a execução de cada caso de teste individualmente.
    ```shell
    go test -v
    ```

#### Resultado Esperado da Execução Automatizada (que os desenvolvedores chegaram)

A execução bem-sucedida do comando acima deve produzir a seguinte saída no terminal, indicando que todos os três casos de teste passaram:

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

#### RESULTADO REAL

O resultado real dos testes saiu exatamente como planejado, segue o print da comprovação:

<br>
<div align="center">
    <sub>Figura X - prints testes unitários Visualizar eventos</sub>
    <br>
    <img src="assets\testes_backend\printTestsUnitarListAllEvents.jpg" width="100%" alt="prints testes unitários Visualizar eventos">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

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

#### Documentação de Caso de Teste: Função Lambda de Envio de E-mail de Confirmação

**RF9 - Enviar ingresso por e-mail:** Após a compra, o sistema envia o ingresso para o e-mail cadastrado pelo usuário.

Os testes a seguir garantem que a função processe corretamente as mensagens recebidas da fila SQS, formate os dados e lide com cenários de sucesso e de falha, isolando a lógica da função de serviços externos como o SendGrid através do uso de mocks.

---

#### PREPARAÇÃO

Antes de executar os testes, o ambiente de desenvolvimento deve ser configurado da seguinte forma:

1.  **Ambiente Python:** É necessário ter o Python 3.8 (ou superior) instalado.
2.  **Instalação de Dependências:** O framework de testes `pytest` e a biblioteca `pytest-mock` devem ser instalados. Isso pode ser feito com o seguinte comando:
    ```bash
    pip install pytest pytest-mock
    ```
3.  **Estrutura de Arquivos:** O projeto deve seguir a estrutura de diretórios esperada, onde os testes estão localizados em `apps/terraform/lambda_terraform/tests/` e o código da função em `apps/terraform/lambda_terraform/src/`.
4.  **Dados de Teste:** O arquivo `sqs.json`, contendo a carga de dados para simular uma mensagem da fila SQS, deve estar presente no diretório de testes (`apps/terraform/lambda_terraform/tests/`). O conteúdo do arquivo deve ser:
    ```json
    {
      "customerId": 6969,
      "amount": 30035,
      "currency": "brl",
      "receiptEmail": "igor.oliveira@sou.inteli.edu.br"
    }
    ```

#### CONFIGURAÇÃO INICIAL

Para executar os testes, siga este procedimento:

1.  Abra um terminal ou prompt de comando.
2.  Navegue até o diretório raiz do projeto da função Lambda, utilizando o comando:
    ```bash
    cd apps/terraform/lambda_terraform
    ```
    Esta é a pasta que contém os diretórios `src` e `tests`.

#### PASSOS PARA A EXECUÇÃO

Com o terminal aberto no diretório `apps/terraform/lambda_terraform`, execute o seguinte comando para iniciar a suíte de testes unitários:

```bash
pytest -v tests/test_lambda_handler.py
```

Este comando irá descobrir e executar automaticamente os testes definidos no arquivo `tests/test_lambda_handler.py`. Os seguintes cenários são validados durante a execução:

1.  **Teste de Processamento Válido (`test_single_record_processing`):** Simula o recebimento de uma mensagem SQS válida do arquivo `sqs.json`. O serviço SendGrid é simulado (mock) para responder com sucesso, confirmando que a lógica de formatação e envio da função opera como esperado no cenário ideal.
2.  **Teste de JSON Inválido (`test_invalid_json`):** Simula o recebimento de uma mensagem SQS cujo corpo não é um JSON bem formatado (contém a string `"invalid json data"`). Este teste verifica a capacidade da função de tratar dados corrompidos de forma segura.
3.  **Teste com Moeda Diferente (`test_different_currency`):** Simula uma mensagem SQS válida, mas com a moeda definida como `"usd"` e o valor de `30035`. O objetivo é validar se a função formata corretamente o valor monetário para dólares (`$ 300.35`).
4.  **Teste de Erro na API Externa (`test_sendgrid_error`):** Simula o recebimento de uma mensagem SQS válida, mas o serviço SendGrid é simulado para retornar um erro (`Exception("SendGrid API Error")`). Este caso de teste valida o tratamento de falhas em serviços externos dos quais a função depende.

#### RESULTADOS ESPERADOS

Após a execução do comando `pytest`, a saída no terminal deve indicar que todos os 4 testes passaram com sucesso. A seguir, detalha-se o resultado esperado para cada caso de teste individual:

1.  **Teste de Processamento Válido:** A função deve retornar um código de status `200` e um corpo de resposta JSON contendo a mensagem:
    ```json
    { "message": "Email sent successfully" }
    ```
2.  **Teste de JSON Inválido:** A função deve identificar o erro de formatação e retornar um código de status `400`, com um corpo de resposta indicando o erro:
    ```json
    { "error": "Invalid JSON format in SQS message" }
    ```
3.  **Teste com Moeda Diferente:** A função deve processar a mensagem e retornar um código de status `200`. O corpo da resposta deve conter o valor formatado para a moeda USD:
    ```json
    {
      "message": "Email sent successfully",
      "recipient": "test@example.com",
      "amount": "$ 300.35"
    }
    ```
4.  **Teste de Erro na API Externa:** A função deve capturar a exceção do serviço simulado e retornar um código de status `500`, com um corpo de resposta detalhando a falha:
    ```json
    { "error": "Failed to send email: SendGrid API Error" }
    ```

A saída final no terminal deve ser semelhante a:

```
============================= test session starts ==============================
...
collected 4 items

tests/test_lambda_handler.py ....                                        [100%]

============================== 4 passed in ...s ===============================
```

#### RESULTADO REAL

O resultado real dos testes saiu exatamente como planejado, segue o print da comprovação:

<br>
<div align="center">
    <sub>Figura X - prints testes unitários Lambda</sub>
    <br>
    <img src="assets\testes_backend\printTestsUntariosLambdaMaisAtualizados.jpg" width="100%" alt="prints testes unitários Lambda">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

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

#### Testes em React (Pesquisa e Filtro de eventos)
1. Certifique-se de que o **backend esteja rodando** localmente ou em ambiente acessível, já que os testes fazem chamadas reais.
2. Instale as dependências do frontend:
   ```bash
   npm install
   ```
3. Execute os testes de integração:
   ```bash
   npm test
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

Caminho do arquivo do teste: `apps\frontend\src\pages\event\EventsPage.integration.test.tsx`

#### Objetivo
Verificar se a funcionalidade de **pesquisa de eventos** está corretamente integrada ao backend, permitindo buscar eventos por nome e exibi-los na interface.

#### Pré-condições
- Backend em execução e acessível.
- Banco de dados com eventos cadastrados.
- Frontend configurado com acesso ao backend.

#### Procedimento de Teste
1. Acessar a tela de listagem de eventos.
2. Digitar o termo **"Show"** no campo de busca.
3. Acionar o botão de busca.
4. Verificar se os resultados são retornados do backend e exibidos na tela.

#### Resultados Esperados
- O campo de busca dispara uma requisição ao backend.
- Os eventos correspondentes ao termo buscado são exibidos na interface.
- Apenas eventos relacionados ao termo aparecem.

**Saída esperada no terminal (exemplo):**
```bash
PASS  src/pages/EventsPage.test.js
  Integração real: Pesquisa de eventos (RF5)
    ✓ deve buscar e exibir eventos do backend real (124ms)
```

#### Resultado
O teste funcionou corretamente, confirmando que a pesquisa de eventos retorna dados reais do backend.

**Saída obtida no terminal:**
```bash
Integração real: Pesquisa de eventos (RF5)
  ✓ deve buscar e exibir eventos do backend real (138ms)
```

---

### Teste de integração 4: Filtrar por tipo de evento (RF6)

Caminho do arquivo do teste: `apps\frontend\src\pages\event\EventsPage.integration.test.tsx`

#### Objetivo
Verificar se a funcionalidade de **filtro por tipo de evento** está corretamente integrada ao backend, exibindo apenas os eventos do tipo selecionado.

#### Pré-condições
- Backend em execução e acessível.
- Banco de dados com eventos cadastrados de diferentes tipos (ex.: Teatro, Show, Esporte).
- Frontend configurado com acesso ao backend.

#### Procedimento de Teste
1. Acessar a tela de listagem de eventos.
2. Selecionar no filtro de tipos a opção **"Teatro"**.
3. Aguardar a atualização dos resultados.
4. Verificar que apenas eventos do tipo "Teatro" aparecem listados.

#### Resultados Esperados
- O filtro dispara uma requisição ao backend.
- Apenas eventos do tipo selecionado são retornados e exibidos.
- Eventos de outros tipos não devem aparecer.

**Saída esperada no terminal (exemplo):**
```bash
PASS  src/pages/EventsPage.test.js
  Integração real: Filtrar por tipo de evento (RF6)
    ✓ deve filtrar eventos por tipo usando o backend real (101ms)
```

#### Resultado
O teste foi executado com sucesso, validando a integração da funcionalidade de filtro por tipo de evento.

**Saída obtida no terminal:**
```bash
Integração real: Filtrar por tipo de evento (RF6)
  ✓ deve filtrar eventos por tipo usando o backend real (115ms)
```


## Testes de microserviços

Os testes de microserviços foram realizados para garantir que os serviços funcionem corretamente em ambiente local. Esses testes incluem a verificação de endpoints e a verificação de saúde dos serviços.

Para realizar esses testes, é necessário que os microserviços estejam devidamente rodando na sua máquina local, utilizando as portas definidas para cada serviço.

---


### Instruções para Execução

1. Conecte-se via SSH na instância EC2:
   ```bash
   ssh -i sua-chave.pem ubuntu@<EC2_PUBLIC_IP>
   ```
2. Crie um arquivo chamado `test_microservices.sh` dentro da EC2 com o conteúdo abaixo.
3. Torne o script executável e rode os testes:
   ```bash
   chmod +x test_microservices.sh
   ./test_microservices.sh
   ```

### Script de Teste (`test_microservices.sh`)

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

---

## Teste de microserviços 1: Auth (porta 8084)

### Objetivo
Verificar se o microserviço **Auth** está ativo e responde no endpoint de saúde.

### Pré-condições
- Microserviço Auth rodando na EC2.
- Porta **8084** liberada.

### Procedimento de Teste
1. Enviar requisição HTTP para `http://localhost:8084/health`.
2. Verificar se o retorno é **200 OK**.

### Resultados Esperados
- O microserviço responde com **HTTP 200** indicando que está ativo.

---

## Teste de microserviços 2: Booking (porta 8002)

### Objetivo
Verificar se o microserviço **Booking** está ativo e responde no endpoint de saúde.

### Pré-condições
- Microserviço Booking rodando na EC2.
- Porta **8002** liberada.

### Procedimento de Teste
1. Enviar requisição HTTP para `http://localhost:8002/health`.
2. Verificar se o retorno é **200 OK**.

### Resultados Esperados
- O microserviço responde com **HTTP 200** indicando que está ativo.

---

## Teste de microserviços 3: Events (porta 8000)

### Objetivo
Verificar se o microserviço **Events** está ativo e responde no endpoint de saúde.

### Pré-condições
- Microserviço Events rodando na EC2.
- Porta **8000** liberada.

### Procedimento de Teste
1. Enviar requisição HTTP para `http://localhost:8000/health`.
2. Verificar se o retorno é **200 OK**.

### Resultados Esperados
- O microserviço responde com **HTTP 200** indicando que está ativo.

---

## Teste de microserviços 4: Payment (porta 9000)

### Objetivo
Verificar se o microserviço **Payment** está ativo e responde no endpoint de saúde.

### Pré-condições
- Microserviço Payment rodando na EC2.
- Porta **9000** liberada.

### Procedimento de Teste
1. Enviar requisição HTTP para `http://localhost:9000/health`.
2. Verificar se o retorno é **200 OK**.

### Resultados Esperados
- O microserviço responde com **HTTP 200** indicando que está ativo.

---

## Teste de microserviços 5: Tickets (porta 8001)

### Objetivo
Verificar se o microserviço **Tickets** está ativo e responde no endpoint de saúde.

### Pré-condições
- Microserviço Tickets rodando na EC2.
- Porta **8001** liberada.

### Procedimento de Teste
1. Enviar requisição HTTP para `http://localhost:8001/health`.
2. Verificar se o retorno é **200 OK**.

### Resultados Esperados
- O microserviço responde com **HTTP 200** indicando que está ativo.

---

## Resultado Consolidado

Ao rodar o script, a saída esperada no terminal será algo semelhante:

```bash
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




