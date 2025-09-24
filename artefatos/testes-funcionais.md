# Testes Funcionais do Sistema

Os testes são uma parte essencial do desenvolvimento de software, garantindo que o sistema funcione conforme o esperado. Este documento descreve os testes funcionais realizados no sistema, incluindo os casos de teste, os resultados esperados e os resultados obtidos.

O objetivo principal dos testes funcionais é validar que o sistema atende aos requisitos especificados e que todas as funcionalidades estão operando corretamente, confome o [documento de requisitos](requisitos.md).

## Testes unitários

Os testes unitários foram desenvolvidos para verificar o funcionamento correto de componentes individuais do sistema. Cada unidade foi testada isoladamente para garantir que cada parte do código funcione conforme o esperado.

### Teste unitário 1: Visualização de eventos (RF1)

<!-- Descrição do teste unitário 1 -->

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

Os testes de integração foram realizados para garantir que diferentes módulos do sistema funcionem corretamente quando integrados. Esses testes verificam a interação entre componentes e a troca de dados entre eles.

Dentro dessa modalidade, dois tipos de testes são ideiais para garantir a qualidade do sistema:

- **Teste de integração com o banco de dados**: Verifica se o sistema consegue se comunicar corretamente com o banco de dados, realizando operações como leitura, escrita, atualização e exclusão de dados.
- **Teste de integração front-backend**: Garante que a interface do usuário (frontend) interaja corretamente com o servidor (backend), assegurando que as requisições e respostas sejam tratadas adequadamente.

### Teste de integração 1: Reserva para compra de ingressos (RF2)

<!-- Descrição do teste de integração 1 -->

### Teste de integração 2: Autenticação (RF4)

<!-- Descrição do teste de integração 2 -->

### Teste de integração 3: Pesquisa de eventos (RF5)

<!-- Descrição do teste de integração 3 -->

### Teste de integração 4: Filtrar por tipo de evento (RF6)

<!-- Descrição do teste de integração 4 -->

## Testes de microserviços

Os testes de microserviços foram realizados para garantir que o deploy dos microserviços funcione corretamente. Esses testes incluem a verificação de endpoints e a verificação de saúde dos serviços via o serviço CloudWatch da AWS.

