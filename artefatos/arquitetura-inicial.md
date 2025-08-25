# Arquitetura Inicial da Plataforma Pulse Stage

---

## 1. Diagrama de Atividade

Como parte do entendimento do negócio do produto, foram modelados os fluxos de processo atual (AS-IS) e proposto (TO-BE), utilizando notação BPMN e diagramas de atividades. Os diagramas foram elaborados no Visual Paradigm Online ([link](https://online.visual-paradigm.com/pt/)). O objetivo é detalhar as interações entre os principais atores envolvidos na venda de ingressos e gestão de eventos, evidenciando as melhorias trazidas pela nova arquitetura baseada em microsserviços e AWS.

### 1.1 Atores Principais

O processo envolve dois grandes grupos de atores:

- **Organizador:** Responsável por cadastrar e gerenciar eventos, acompanhar vendas e interagir com o sistema para criar experiências de alta demanda.
- **Participante:** Usuário final que navega pelos eventos, entra em filas virtuais, realiza compras e recebe seus ingressos.

### 1.2 Fluxo de Negócio Atual (AS-IS)

O fluxo atual é suportado por uma plataforma monolítica, com baixa escalabilidade e instabilidades em momentos de alta demanda. As principais etapas são:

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

### 1.3 Fluxo de Negócio Proposto (TO-BE)

A nova plataforma Pulse Stage automatiza e moderniza o fluxo de eventos e vendas, garantindo eficiência, escalabilidade e confiabilidade. O sistema é baseado em microsserviços, Kubernetes, Docker e AWS (EC2, SQS, Lambda, RDS, DynamoDB, ElastiCache).

#### 1.3.1 Visão Geral do Processo

- **Organizador:** Cadastra eventos, acompanha vendas em tempo real, recebe notificações automáticas e gerencia filas virtuais.
- **Participante:** Navega por eventos, entra em filas virtuais, realiza compra rápida e segura, recebe ingresso digital instantaneamente.

Abaixo estão os diagramas de atividades que ilustram os fluxos do organizador e do participante na nova plataforma.

<div align="center">
<b>Figura 1 - Diagrama de Atividades do Organizador</b><br>
<img src="../artefatos/assets/arquitetura-inicial/atividade-organizador.png" alt="Fluxo do Organizador" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

<div align="center">

O diagrama acima detalha, de forma centralizada, todas as etapas vivenciadas pelo organizador na plataforma Pulse Stage. Desde o cadastro inicial do evento, passando pela configuração de filas virtuais, até o acompanhamento em tempo real das vendas e o recebimento de notificações automáticas, cada ação é automatizada para garantir eficiência, escalabilidade e controle total sobre o processo. O organizador pode monitorar o desempenho dos eventos, gerenciar o fluxo de participantes e tomar decisões rápidas com base em dados atualizados, proporcionando uma gestão moderna e sem gargalos.

<br>

<b>Figura 2 - Diagrama de Atividades do Participante</b><br>
<img src="../artefatos/assets/arquitetura-inicial/atividade-user.png" alt="Fluxo do Participante" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>

<br>

O diagrama acima, também centralizado, ilustra o fluxo completo do participante na plataforma. O usuário navega facilmente pelos eventos disponíveis, entra em filas virtuais com transparência sobre sua posição, realiza a compra de ingressos de forma rápida e segura, e recebe instantaneamente o ingresso digital em seu dispositivo. Todo o processo é otimizado para oferecer uma experiência fluida, sem lentidão ou falhas, destacando a agilidade, confiabilidade e modernidade proporcionadas pela nova arquitetura da Pulse Stage.

</div>

#### 1.3.2 Benefícios do Novo Fluxo

- **Escalabilidade:** Microsserviços e filas garantem performance em alta demanda.
- **Automação:** Checkout, envio de ingressos e validação são automáticos.
- **Monitoramento:** Filas (SQS) e cache (Redis) garantem rastreabilidade e performance.
- **Centralização de Dados:** Bancos Postgres e DynamoDB armazenam todas as informações.
- **Confiabilidade:** Redução de falhas e aumento de disponibilidade.
- **Experiência do Usuário:** Fluxo rápido, confiável e transparente, eliminando travamentos do sistema legado.

---
## 2. Diagrama de Componentes da UML

Esta seção apresenta o diagrama de componentes UML da solução **Pulse Stage**, estruturado para refletir uma arquitetura moderna baseada em microsserviços. Os diagramas foram organizados em blocos temáticos (**Frontend & Gateway, Auth, Eventos & Ingressos, Compra & Pagamento, Observabilidade & Infraestrutura AWS**) para facilitar o entendimento das responsabilidades e interações de cada domínio.

### Visão Geral dos Domínios

Cada bloco representa um conjunto de funcionalidades e serviços que atuam de forma independente, mas se comunicam por meio de APIs e filas de mensagens. Essa abordagem garante escalabilidade, modularidade e facilidade de manutenção.

- **Frontend & API Gateway:** Responsável pela interface do usuário e roteamento das requisições para os microsserviços.
- **Auth Service:** Centraliza autenticação, autorização e gestão de identidade dos usuários.
- **Eventos & Ingressos:** Gerencia o ciclo de vida dos eventos e o controle de ingressos, incluindo estoque, reservas e emissão.
- **Compra & Pagamento:** Orquestra o processo de compra, valida disponibilidade, integra com provedores de pagamento e realiza o envio de ingressos digitais.
- **Observabilidade & Infraestrutura AWS:** Garante monitoramento, logging, escalabilidade e alta disponibilidade dos serviços.

### Componentes e Relacionamentos

Cada componente foi desenvolvido com tecnologias específicas, escolhidas para atender requisitos de performance, segurança e escalabilidade:

- **Frontend Web:** Implementado em React, TypeScript e TailwindCSS, oferece uma experiência moderna e responsiva.
- **API Gateway:** Utiliza AWS API Gateway para centralizar autenticação, logging e roteamento.
- **Auth Service:** Desenvolvido em Python, utiliza RDS PostgreSQL para persistência segura de dados de usuários.
- **Evento Service:** Em Go, utiliza DynamoDB para alta escalabilidade e Redis para cache.
- **Ingressos Service:** Em Go, utiliza RDS PostgreSQL para consistência transacional e Redis para consultas rápidas.
- **Compra Service:** Em Go, coordena o fluxo de compra e integra com o serviço de pagamento.
- **Pagamento Service:** Em TypeScript/Node.js, conecta provedores externos e gerencia transações.
- **Filas SQS:** Organizam o processamento assíncrono de compras, e-mails e controle de acesso em alta demanda.
- **Lambda:** Função serverless para envio automático de ingressos digitais.
- **Prometheus, Grafana e CloudWatch:** Garantem observabilidade, métricas e alertas em tempo real.
- **EC2 & EKS:** Hospedam e orquestram os microsserviços, garantindo alta disponibilidade e escalabilidade.

### Interações Principais

O fluxo de interação entre os componentes segue o padrão:

1. Usuário acessa o frontend via Route 53, hospedado em EC2.
2. API Gateway recebe e roteia as requisições para os microsserviços.
3. Microsserviços interagem com seus bancos de dados específicos (Postgres ou DynamoDB).
4. Filas SQS organizam o processamento assíncrono em cenários de alta demanda.
5. Lambda envia ingressos digitais após confirmação de compra.
6. Logs e métricas são centralizados em CloudWatch e Prometheus, com dashboards no Grafana.

Essa arquitetura garante que cada domínio do sistema seja independente, escalável e facilmente monitorado, proporcionando uma experiência robusta tanto para organizadores quanto para participantes.

---

## 3. Linguagens e Tecnologias Utilizadas

Esta seção apresenta as principais tecnologias adotadas na plataforma Pulse Stage, destacando os critérios de escolha e os benefícios para cada domínio do sistema.

### 3.1 Frontend (Web)

- **React + TypeScript + TailwindCSS:**  
    Utilizados para criar interfaces modernas, responsivas e escaláveis, com alta produtividade no desenvolvimento e facilidade de manutenção. O uso de TypeScript garante maior segurança e previsibilidade no código, enquanto TailwindCSS acelera a estilização e padroniza o design.

### 3.2 Backend

- **Microsserviços:**
    - **Evento, Ingressos, Compra (Go):**  
        Go foi escolhido pela sua alta performance, baixo consumo de recursos e excelente suporte à concorrência, essenciais para cenários de alta demanda.
    - **Pagamento (TypeScript/Node.js):**  
        Node.js oferece integração eficiente com provedores de pagamento e um ecossistema robusto de bibliotecas, facilitando a implementação de fluxos financeiros seguros.
    - **Auth (Python):**  
        Python proporciona flexibilidade, produtividade e acesso a bibliotecas maduras para autenticação e segurança.
    - **Send (Lambda - Go):**  
        Função serverless em Go para envio automático de e-mails, garantindo escalabilidade e baixo custo operacional.
- **Orquestração:**  
    Kubernetes (EKS) sobre Docker, permitindo automação de deploys, escalabilidade horizontal e alta disponibilidade dos microsserviços.
- **API Gateway:**  
    AWS API Gateway centraliza autenticação, roteamento e monitoramento das requisições.

### 3.3 Bancos de Dados

- **PostgreSQL (RDS):**  
    Utilizado em serviços que exigem transações consistentes e integridade de dados, como autenticação e controle de ingressos.
- **DynamoDB:**  
    Escolhido para serviços que demandam alta escalabilidade e baixa latência, como eventos, compras e pagamentos.
- **Redis:**  
    Implementado como cache para acelerar consultas e gerenciar filas em tempo real, aumentando a performance do sistema.

### 3.4 Mensageria

- **Amazon SQS:**  
    Utilizada para organizar o processamento assíncrono de filas de espera, compras e envio de e-mails, garantindo resiliência e escalabilidade em picos de acesso.

### 3.5 Observabilidade

- **CloudWatch:**  
    Centraliza logs e métricas nativas da AWS, facilitando o monitoramento e a detecção de incidentes.
- **Prometheus:**  
    Coleta métricas customizadas dos microsserviços, permitindo análise detalhada de performance.
- **Grafana:**  
    Oferece dashboards interativos para visualização dos dados operacionais e acompanhamento em tempo real.

### 3.6 Infraestrutura

- **AWS EC2:**  
    Hospeda os serviços frontend e backend, garantindo flexibilidade e controle sobre os recursos computacionais.
- **AWS Route 53:**  
    Gerencia DNS e roteamento de tráfego, assegurando alta disponibilidade e confiabilidade no acesso à plataforma.
- **AWS Lambda:**  
    Executa funções assíncronas, como envio de e-mails, com escalabilidade automática e baixo custo.

Essas tecnologias foram selecionadas para garantir uma arquitetura robusta, escalável e segura, alinhada às melhores práticas do mercado e preparada para atender grandes volumes de usuários e transações.

---

## 4. Diagrama de Implantação

O diagrama de implantação detalha a arquitetura de microsserviços e componentes AWS utilizados na plataforma Pulse Stage. Para visualizar o diagrama completo, acesse o link abaixo:

- [Diagrama de Implantação no Visual Paradigm Online](https://online.visual-paradigm.com/pt/)

O novo Pulse Stage entrega valor ao organizador e ao participante ao automatizar processos, garantir conformidade e proporcionar uma experiência moderna e eficiente, alinhada às melhores práticas de arquitetura de sistemas.
