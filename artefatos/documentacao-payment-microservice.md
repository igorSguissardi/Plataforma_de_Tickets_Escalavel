# Diagramas de Sequência UML - Microsserviço de Pagamento

## Visão Geral

O microsserviço de pagamento é responsável por processar transações financeiras utilizando a API do Stripe. Implementado com NestJS, segue a arquitetura hexagonal (Clean Architecture) com separação clara entre camadas de domínio, aplicação e infraestrutura.


## Fluxo 1: Criar Payment Intent

<br>
<div align="center">
    <sub>Fluxo 1: Criar Payment Intent - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-payment\image-1.png" width="75%" alt="Fluxo 1: Criar Payment Intent - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Endpoint
`POST /subscription`

### Descrição
Cria um payment intent no Stripe para iniciar o processo de pagamento.

### Passos principais:
1. **Autenticação**: JwtAuthGuard valida o token JWT
2. **Execução do Use Case**: CreatePaymentIntentUseCase orquestra o processo
3. **Integração com Stripe**: StripePaymentGateway chama a API do Stripe
4. **Criação da entidade**: Payment entity é criada com dados do Stripe
5. **Resposta**: clientSecret é retornado para o frontend

### Headers obrigatórios:
- `Authorization: Bearer <jwt_token>`


### Regras de negócio:
- Amount deve ser em centavos (ex: R$ 10,00 = 1000)
- Currency padrão é 'brl' se não especificado
- Payment method types fixo como ['card']
- Usuário deve estar autenticado

---

## Fluxo 2: Webhook - Payment Succeeded

<br>
<div align="center">
    <sub>Fluxo 2: Webhook Payment Succeeded - Diagrama de Sequência UML</sub>
    <br>
    <img src="assets\modelagem-payment\image-2.png" width="75%" alt="Fluxo 2: Webhook Payment Succeeded - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Endpoint
`POST /webhook` (configurado no Stripe Dashboard)

### Descrição
Processa webhook do Stripe quando um pagamento é concluído com sucesso.

### Passos principais:
1. **Recebimento do webhook**: Stripe envia evento 'payment_intent.succeeded'
2. **Handler do webhook**: SubscriptionWebhookHandler processa o evento
3. **Execução do Use Case**: HandleSuccessfulPaymentUseCase trata o sucesso
4. **Envio para fila**: SqsGateway envia mensagem para fila 'ticketsProducer1'
5. **Confirmação**: Retorna 200 OK para o Stripe

### Webhook event:
- **Event type**: `payment_intent.succeeded`
- **Handler**: `@StripeWebhookHandler('payment_intent.succeeded')`


### Características:
- Processamento assíncrono via SQS
- Garantia de entrega da mensagem
- Desacoplamento com outros microsserviços
- Tratamento de erro com try/catch

---

## Fluxo 3: Fluxo Completo End-to-End


### Descrição
Fluxo completo desde a criação do payment intent até o processamento do webhook.

### Fases do processo:

#### **Fase 1: Criar Payment Intent**
- Cliente inicia pagamento no frontend
- Backend cria payment intent no Stripe
- Frontend recebe clientSecret

#### **Fase 2: Cliente realiza pagamento**
- Cliente preenche dados do cartão
- Frontend chama Stripe diretamente (confirmPayment)
- Stripe processa o pagamento

#### **Fase 3: Webhook - Pagamento processado**
- Stripe envia webhook de sucesso
- Backend processa webhook
- Mensagem é enviada para fila SQS
- Outros microsserviços são notificados

### Integração com outros serviços:
- **Tickets Service**: Criação de ingressos
- **Email Service**: Envio de confirmação
- **Notification Service**: Notificações push


