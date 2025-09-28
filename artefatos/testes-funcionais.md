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

### teste de integração 5: Enviar mensagem por e-mail (RF9);

#### Caso de Teste: Envio de E-mail de Confirmação de Compra (Teste de Integração)

Este documento detalha o caso de teste de integração para a função Lambda responsável pelo envio de e-mails de confirmação de compra. O objetivo é validar o Requisito Funcional 9 (RF9), que estipula o envio do ingresso comprado para o e-mail do usuário.

Este teste verifica a integração completa do fluxo: a ativação da função Lambda com dados de uma compra, o processamento desses dados e o envio real de um e-mail através do serviço SendGrid, garantindo que o e-mail chegue corretamente ao seu destino.

#### PREPARAÇÃO

Antes de executar o teste, é necessário configurar o ambiente para permitir o envio real de e-mails.

1.  **Criação do arquivo de configuração:** Na raiz do projeto da função Lambda (`apps/terraform/lambda_terraform/`), crie um arquivo chamado `terraform.tfvars`.
2.  **Definição das variáveis de ambiente:** Adicione as seguintes variáveis a este arquivo, substituindo os valores de exemplo pelos seus dados reais do serviço SendGrid:
    ```hcl
    sendgrid_api_key = "SG.SUA_CHAVE_DE_API_DO_SENDGRID_AQUI"
    from_email = "seu-email-verificado@exemplo.com"
    ```
3.  **Configuração dos dados da compra:** O teste utilizará os dados do arquivo `apps/terraform/lambda_terraform/tests/sqs.json` para simular a mensagem recebida da fila SQS. Verifique se o conteúdo deste arquivo está conforme o esperado:

    ```json
    {
      "customerId": 6969,
      "amount": 30035,
      "currency": "brl",
      "receiptEmail": "igor.oliveira@sou.inteli.edu.br"
    }
    ```

    _Nota: O e-mail no arquivo `sqs.json` está codificado em entidades HTML e será decodificado pelo sistema. O endereço real é `igor.oliveira@sou.inteli.edu.br`._

4.  **Instalação de dependências:** Certifique-se de que a biblioteca `hcl2` do Python está instalada para que o script de teste possa ler o arquivo `.tfvars`:
    ```sh
    pip install python-hcl2 pytest
    ```

#### 3 CONFIGURAÇÃO INICIAL

O teste de integração é projetado para simular o cenário real em que o microsserviço "buy tickets" conclui uma compra e envia uma mensagem para uma fila SQS. O script de teste `sending_test.py` assume o papel desse gatilho. Ele lê os detalhes da compra do arquivo `sqs.json`, carrega as credenciais do SendGrid a partir do arquivo `terraform.tfvars` e invoca a função `lambda_handler` com esses dados, exatamente como a AWS faria em um ambiente de produção.

#### PASSOS PARA A EXECUÇÃO

1.  Abra o terminal ou o prompt de comando.
2.  Navegue até o diretório raiz da função Lambda:
    ```sh
    cd apps/terraform/lambda_terraform
    ```
3.  Execute o arquivo de teste de integração específico usando o Pytest:
    ```sh
    pytest tests/sending_test.py
    ```

#### RESULTADOS ESPERADOS

Ao final da execução, os seguintes resultados devem ser observados para confirmar o sucesso do teste:

1.  **Saída no Terminal:** O terminal exibirá uma mensagem indicando que o teste foi bem-sucedido e confirmará o envio do e-mail para o destinatário especificado no arquivo `sqs.json`. A saída será semelhante a:
    ```
    ============================= test session starts ==============================
    ...
    tests/sending_test.py .                                                   [100%]
    Email sent to: xxxxxxxx@sou.inteli.edu.br
    ============================== 1 passed in ...s ===============================
    ```
2.  **Recebimento do E-mail:** O destinatário, `igor.oliveira@sou.inteli.edu.br`, deve receber um e-mail de confirmação da compra.
3.  **Conteúdo do E-mail:** O corpo do e-mail recebido deve conter os detalhes da transação, incluindo o valor da compra formatado corretamente, que neste caso é `R$ 300,35`.
4.  **Resposta da Função:** A execução da função Lambda no teste deve retornar um código de status `200` e um corpo de resposta JSON contendo a mensagem: `{"message": "Email sent successfully", ...}`.
5.  

#### RESULTADOS REAIS

<br>
<div align="center">
    <sub>Figura X - prints testes unitários Visualizar eventos</sub>
    <br>
    <img src="assets\testes_backend\printTestsUnitarListAllEvents.jpg" width="100%" alt="prints testes unitários Visualizar eventos">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
