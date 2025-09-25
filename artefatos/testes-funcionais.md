# Testes Funcionais do Sistema

Os testes são uma parte essencial do desenvolvimento de software, garantindo que o sistema funcione conforme o esperado. Este documento descreve os testes funcionais realizados no sistema, incluindo os casos de teste, os resultados esperados e os resultados obtidos.

O objetivo principal dos testes funcionais é validar que o sistema atende aos requisitos especificados e que todas as funcionalidades estão operando corretamente, confome o [documento de requisitos](requisitos.md).

## Testes unitários

Os testes unitários foram desenvolvidos para verificar o funcionamento correto de componentes individuais do sistema. Cada unidade foi testada isoladamente para garantir que cada parte do código funcione conforme o esperado.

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
      * `Id`: "1"
      * `Name`: "Teste Event 1"
      * `Description`: "Description 1"
2.  **Evento 2:**
      * `Id`: "2"
      * `Name`: "Teste Event 2"
      * `Description`: "Description 2"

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

-----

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

-----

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

-----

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

### Teste unitário 2: Comprar ingressos (RF2)

<!-- Descrição do teste unitário 2 -->

### Teste unitário 3: Visualizar ingressos (RF3)

<!-- Descrição do teste unitário 3 -->

### Teste unitário 4: Autenticação (RF4)

<!-- Descrição do teste unitário 4 -->

### Teste unitário 5: Escolher tipo de ingresso (RF7)

<!-- Descrição do teste unitário 5 -->

### Teste unitário 6: Cadastrar usuário (RF8)

<!-- Descrição do teste unitário 6 -->

### Teste unitário 7: Enviar ingresso por e-mail (RF9)

<!-- Descrição do teste unitário 7 -->

## Testes de integração