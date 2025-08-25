# Arquitetura Inicial

&nbsp;&nbsp;&nbsp;Como parte do entendimento do negócio do produto, foram modelados os fluxos de processo atual (AS-IS) e proposto (TO-BE), utilizando notação BPMN e diagramas de atividades. Os diagramas foram elaborados no Visual Paradigm Online ([link](https://online.visual-paradigm.com/pt/)). O objetivo é detalhar as interações entre os principais atores envolvidos na venda de ingressos e gestão de eventos, evidenciando as melhorias trazidas pela nova arquitetura baseada em microsserviços e AWS.

## Atores Principais
&nbsp;&nbsp;&nbsp;O processo envolve dois grandes grupos de atores:
- **Organizador:** Responsável por cadastrar e gerenciar eventos, acompanhar vendas e interagir com o sistema para criar experiências de alta demanda.
- **Participante:** Usuário final que navega pelos eventos, entra em filas virtuais, realiza compras e recebe seus ingressos.

## 1. Fluxo de Negócio Atual (AS-IS)

&nbsp;&nbsp;&nbsp;O fluxo atual é suportado por uma plataforma monolítica, com baixa escalabilidade e instabilidades em momentos de alta demanda. As principais etapas são:

1. **Acesso ao Sistema:** Usuário acessa a plataforma legada.
2. **Cadastro de Organizador:** Realizado dentro do sistema monolítico, sujeito a lentidão.
3. **Criação de Evento:** Organizador cadastra evento, operação lenta e sujeita a erros.
4. **Visualização de Evento:** Organizador visualiza evento criado.
5. **Navegação de Eventos:** Participante navega e entra em fila de espera.
6. **Compra de Ingressos:** Participante realiza compra, checkout pode falhar ou ser lento.
7. **Pagamento e Confirmação:** Pagamento processado pelo sistema legado, ingresso enviado por e-mail.
8. **Retorno à Home:** Participante retorna à tela inicial.

**Principais Problemas:**
- Baixa escalabilidade e lentidão em lançamentos de alta demanda.
- Dificuldade de manutenção e evolução.
- Falta de monitoramento em tempo real.
- Processos manuais e suscetíveis a erros.

---

## 2. Fluxo de Negócio Proposto (TO-BE)

&nbsp;&nbsp;&nbsp;A nova plataforma Pulse Stage automatiza e moderniza o fluxo de eventos e vendas, garantindo eficiência, escalabilidade e confiabilidade. O sistema é baseado em microsserviços, Kubernetes, Docker e AWS (EC2, SQS, Lambda, RDS, DynamoDB, ElastiCache).

### Visão Geral do Processo
- **Organizador:** Cadastra eventos, acompanha vendas em tempo real, recebe notificações automáticas e gerencia filas virtuais.
- **Participante:** Navega por eventos, entra em filas virtuais, realiza compra rápida e segura, recebe ingresso digital instantaneamente.

&nbsp;&nbsp;&nbsp;Abaixo estão os diagramas de atividades que ilustram os fluxos do organizador e do participante na nova plataforma. Os diagramas foram criados no Visual Paradigm Online:

<br>

<div align="center">
<img src="../artefatos/assets/arquitetura-inicial/atividade-organizador.png" alt="Fluxo do Organizador" width="100%">
<sub>Figura 1 - Diagrama de Atividades do Organizador</sub>
</div>

<br>

&nbsp;&nbsp;&nbsp; O diagrama acima detalha as etapas do organizador, desde o cadastro do evento até o acompanhamento das vendas e gestão de filas virtuais, evidenciando automações e notificações em tempo real.

<br>

<div align="center">
<img src="../artefatos/assets/arquitetura-inicial/atividade-user.png" alt="Fluxo do Participante" width="100%">
<sub>Figura 2 - Diagrama de Atividades do Participante</sub>
</div>

<br>

&nbsp;&nbsp;&nbsp; O diagrama acima mostra o fluxo do participante, incluindo navegação por eventos, entrada em filas virtuais, compra rápida e recebimento instantâneo do ingresso digital, destacando a experiência aprimorada.

---

### Benefícios do Novo Fluxo
- **Escalabilidade:** Microsserviços e filas garantem performance em alta demanda.
- **Automação:** Checkout, envio de ingressos e validação são automáticos.
- **Monitoramento:** Filas (SQS) e cache (Redis) garantem rastreabilidade e performance.
- **Centralização de Dados:** Bancos Postgres e DynamoDB armazenam todas as informações.
- **Confiabilidade:** Redução de falhas e aumento de disponibilidade.
- **Experiência do Usuário:** Fluxo rápido, confiável e transparente, eliminando travamentos do sistema legado.

---


# 5.2 Diagrama de Componentes da UML

Esta seção descreve o diagrama de componentes em UML da solução **Pulse Stage**, alinhada a um modelo orientado a microsserviços. Os diagramas foram divididos em **múltiplos blocos (Frontend & Gateway, Auth, Eventos & Ingressos, Compra & Pagamento, Observabilidade & Infraestrutura AWS)** para melhor legibilidade. Cada diagrama ilustra um domínio do sistema e suas interações principais.

<br>
<div align="center">
<sub>Figura X - Diagrama de Componentes (Visão Geral por Domínios)</sub>
<br>
<br>
<img src="../documentos/img/diagramacomp.png" alt='Diagrama de Componentes' width="100%">
<br>
<br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

---

## Descrição dos Componentes e Relacionamentos

A arquitetura do sistema é composta pelos seguintes componentes principais:

### 1. **Frontend & API Gateway**

* **Frontend Web (React + TS + Tailwind):** É a interface do usuário acessada via navegador. Permite que organizadores criem eventos e que usuários visualizem e adquiram ingressos.
* **API Gateway (AWS API Gateway):** É o ponto único de entrada para as requisições do frontend. Encaminha as chamadas para os microsserviços corretos, podendo aplicar autenticação, logging e rate limiting.
* **Route 53 (DNS):** Responsável pela resolução de nomes de domínio e roteamento de tráfego para o frontend hospedado em EC2.

---

### 2. **Auth Service**

* **Auth Service (Python):** Serviço de autenticação e autorização de usuários, responsável por login, registro e controle de identidade.
* **RDS PostgreSQL (Auth):** Banco relacional que persiste dados de usuários, credenciais e sessões.

---

### 3. **Eventos & Ingressos**

* **Evento Service (Go):** Microsserviço responsável pela criação e gerenciamento de eventos. Utiliza **DynamoDB** como persistência principal e **Redis** para cache.
* **Ingressos Service (Go):** Gerencia os ingressos de cada evento (estoque, reserva e disponibilidade). Utiliza **RDS PostgreSQL** para garantir consistência transacional e **Redis** para consultas rápidas.
* **Fila de Espera (SQS):** Controla o acesso de usuários em eventos de alta demanda, garantindo ordem de entrada na compra.

---

### 4. **Compra & Pagamento**

* **Compra Service (Go):** Coordena o fluxo de compra de ingressos, verificando disponibilidade e integrando com pagamento.
* **Pagamento Service (TypeScript):** Responsável pela integração com provedores de pagamento, controle de transações e status.
* **DynamoDB (Compra & Pagamento):** Utilizado para persistência rápida e escalável dos registros de compra e pagamento.
* **Fila de Compra (SQS):** Controla pedidos em processamento, evitando sobrecarga.
* **Lambda (Envio de E-mail):** Função serverless que consome mensagens da fila de e-mails para enviar ingressos e confirmações ao usuário.
* **Fila de E-mails (SQS):** Garante entrega assíncrona dos e-mails disparados após a compra.

---

### 5. **Observabilidade & Infraestrutura AWS**

* **Prometheus:** Coleta métricas dos microsserviços em tempo real.
* **Grafana:** Fornece dashboards de monitoramento, visualizando dados do Prometheus e CloudWatch.
* **CloudWatch:** Serviço da AWS para logs, métricas e alertas dos componentes do sistema.
* **EC2:**

  * Uma instância dedicada ao **Frontend**.
  * Uma instância para o **Backend**, onde estão os containers Docker dos microsserviços.
* **Kubernetes (EKS):** Orquestração dos containers Docker, responsável pelo escalonamento, alta disponibilidade e balanceamento de carga.

---

## Interações

1. O **usuário** acessa o **Frontend Web**, que se comunica com o **API Gateway**.
2. O **API Gateway** roteia as requisições para o microsserviço apropriado (Auth, Evento, Ingressos, Compra, Pagamento).
3. Cada microsserviço persiste e recupera dados de seus respectivos bancos (Postgres ou DynamoDB).
4. Para cenários de alta demanda, o **Ingressos Service** e o **Compra Service** utilizam **filas SQS** para controlar ordem e consistência.
5. Após pagamento confirmado, o **Lambda** envia ingressos e confirmações por e-mail.
6. Todos os microsserviços publicam métricas no **Prometheus**, logs no **CloudWatch** e dashboards são visualizados no **Grafana**.

---

# 5.4 Linguagens e Tecnologias Utilizadas

### 5.4.1 Frontend (Web)

* **Linguagem/Framework:** React + TypeScript + TailwindCSS

  * **Justificativa:** Permite construção de interfaces modernas, responsivas e com alta produtividade.

### 5.4.2 Backend

* **Microsserviços:**

  * **Evento, Ingressos, Compra (Go):** Escolhidos por sua performance e concorrência eficiente.
  * **Pagamento (TypeScript/Node.js):** Boa integração com provedores de pagamento e ecossistema de bibliotecas.
  * **Auth (Python):** Flexibilidade para autenticação e bibliotecas maduras para segurança.
  * **Send (Lambda - Go):** Função serverless para envio de e-mails com escalabilidade automática.
* **Orquestração:** Kubernetes (EKS) sobre Docker.
* **API Gateway:** AWS API Gateway.

### 5.4.3 Bancos de Dados

* **PostgreSQL (RDS):** Para serviços que exigem consistência (Auth e Ingressos).
* **DynamoDB:** Para serviços orientados a alta escalabilidade (Eventos, Compra e Pagamento).
* **Redis:** Usado como cache para consultas rápidas e controle de filas em tempo real.

### 5.4.4 Mensageria

* **Amazon SQS:** Fila de Espera, Fila de Compra, Fila de E-mails.

### 5.4.5 Observabilidade

* **CloudWatch:** Logs e métricas nativas da AWS.
* **Prometheus:** Coleta de métricas customizadas dos microsserviços.
* **Grafana:** Visualização de dashboards.

### 5.4.6 Infraestrutura

* **AWS EC2:** Hospedagem de frontend e backend.
* **AWS Route 53:** DNS e roteamento de tráfego.
* **AWS Lambda:** Processamento assíncrono de envio de e-mails.


## 3. Diagrama de Implantação

O diagrama de implantação detalha a arquitetura de microsserviços e componentes AWS utilizados na plataforma Pulse Stage. Para visualizar o diagrama completo, acesse o link abaixo:

- [Diagrama de Implantação no Visual Paradigm Online](https://online.visual-paradigm.com/pt/)

---

O novo Pulse Stage entrega valor ao organizador e ao participante ao automatizar processos, garantir conformidade e proporcionar uma experiência moderna e eficiente, alinhada às melhores práticas de arquitetura de sistemas.

