## 1. Diagrama de Atividade

Como parte do entendimento do negócio do produto, foram modelados os fluxos de processo atual (AS-IS) e proposto (TO-BE), utilizando notação BPMN e diagramas de atividades. Os diagramas foram elaborados no Visual Paradigm Online ([link](https://online.visual-paradigm.com/pt/)). O objetivo é detalhar as interações entre os principais atores envolvidos na venda de ingressos e gestão de eventos, evidenciando as melhorias trazidas pela nova arquitetura baseada em microsserviços e AWS.

#### 1.1 Atores Principais

O processo envolve dois grandes grupos de atores:
- **Organizador:** Responsável por cadastrar e gerenciar eventos, acompanhar vendas e interagir com o sistema para criar experiências de alta demanda.
- **Participante:** Usuário final que navega pelos eventos, entra em filas virtuais, realiza compras e recebe seus ingressos.

#### 1.2 Fluxo de Negócio Atual (AS-IS)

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

#### 1.3 Fluxo de Negócio Proposto (TO-BE)

A nova plataforma Pulse Stage automatiza e moderniza o fluxo de eventos e vendas, garantindo eficiência, escalabilidade e confiabilidade. O sistema é baseado em microsserviços, Kubernetes, Docker e AWS (EC2, SQS, Lambda, PostgreSQL em EC2, DynamoDB, ElastiCache, S3).

###### 1.3.1 Visão Geral do Processo

- **Organizador:** Cadastra eventos, acompanha vendas em tempo real, recebe notificações automáticas e gerencia filas virtuais.
- **Participante:** Navega por eventos, entra em filas virtuais, realiza compra rápida e segura, recebe ingresso digital instantaneamente.

Abaixo estão os diagramas de atividades que ilustram os fluxos do organizador e do participante na nova plataforma.

<div align="center">
<b>Figura 1 - Diagrama de Atividades do Organizador</b><br>
<img src="../artefatos/assets/arquitetura-inicial/atividade-organizador.png" alt="Fluxo do Organizador" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

O diagrama acima detalha as etapas do organizador na nova plataforma Pulse Stage, começando pelo cadastro do evento, configuração de detalhes e definição de regras de venda. O organizador pode acompanhar as vendas em tempo real, receber notificações automáticas sobre o andamento das transações e gerenciar filas virtuais para eventos de alta demanda. O fluxo evidencia automações que reduzem tarefas manuais, como o envio de confirmações e relatórios, além de permitir ajustes dinâmicos nas configurações do evento conforme o comportamento dos participantes. Com monitoramento contínuo e integração transparente entre os microsserviços, o organizador tem maior controle sobre o desempenho das vendas, disponibilidade de ingressos e experiência dos usuários, garantindo eficiência, escalabilidade e confiabilidade em todo o processo.

<div align="center">
<b>Figura 2 - Diagrama de Atividades do Participante</b><br>
<img src="../artefatos/assets/arquitetura-inicial/atividade-user.png" alt="Fluxo do Participante" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

O diagrama acima detalha o fluxo do participante na nova plataforma, evidenciando cada etapa da jornada: desde a navegação intuitiva pelos eventos disponíveis, passando pela entrada eficiente em filas virtuais, até a realização de uma compra ágil e segura. O processo de pagamento é automatizado, com validações em tempo real e integração transparente com provedores externos. Após a confirmação, o ingresso digital é enviado instantaneamente ao participante, eliminando atrasos e falhas comuns no sistema legado. Essa abordagem proporciona uma experiência aprimorada, com alta disponibilidade, rastreabilidade e transparência, garantindo satisfação e confiança ao usuário final.

###### 1.3.2 Benefícios do Novo Fluxo

- **Escalabilidade:** Microsserviços e filas garantem performance em alta demanda.
- **Automação:** Checkout, envio de ingressos e validação são automáticos.
- **Monitoramento:** Filas (SQS) e cache (Redis) garantem rastreabilidade e performance.
- **Centralização de Dados:** Bancos Postgres em EC2 e DynamoDB armazenam todas as informações.
- **Confiabilidade:** Redução de falhas e aumento de disponibilidade.
- **Experiência do Usuário:** Fluxo rápido, confiável e transparente, eliminando travamentos do sistema legado.


## 2. Diagrama de Componentes da UML

Esta seção descreve o diagrama de componentes em UML da solução **Pulse Stage**, alinhada a um modelo orientado a microsserviços. Os diagramas foram divididos em múltiplos blocos (**Frontend & Gateway, Auth, Eventos & Ingressos, Compra & Pagamento, Observabilidade & Infraestrutura AWS**) para melhor legibilidade. Cada diagrama ilustra um domínio do sistema e suas interações principais.

<div align="center">
<b>Figura 3 - Diagrama de Componentes (Visão Geral por Domínios)</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-componentes.png" alt="Diagrama de Componentes" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

### 2.1 Frontend & API Gateway

<div align="center">
<b>Figura 4 - Diagrama de Componentes (Frontend & API Gateway)</b><br>
<img src="../artefatos/assets/arquitetura-inicial/infra-frontend.png" alt="Diagrama de Componentes Frontend & Gateway" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição:**  
O **Frontend** foi implementado em **React + TypeScript + Tailwind**, oferecendo uma interface responsiva tanto para **organizadores** quanto para **participantes**.  
As requisições passam pelo **API Gateway** da AWS, que atua como ponto único de entrada, aplicando autenticação, logging e roteamento para os microsserviços.  
O tráfego é roteado pelo **Route 53 (DNS)**, que conecta os usuários ao frontend hospedado em **S3 **.

### 2.2 Auth Service

<div align="center">
<b>Figura 5 - Diagrama de Componentes (Auth Service)</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-auth.png" alt="Diagrama de Componentes Auth" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição:**  
O **Auth Service**, desenvolvido em **Python**, centraliza autenticação e autorização de usuários.  
Todos os dados de identidade, credenciais e sessões são persistidos em **EC2 PostgreSQL** (com schema separado para Auth).  
Esse serviço garante segurança, isolamento e escalabilidade do processo de login/registro.

### 2.3 Eventos & Ingressos

<div align="center">
<b>Figura 6 - Diagrama de Componentes (Eventos & Ingressos)</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-events.png" alt="Diagrama de Componentes Eventos e Ingressos" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição:**  
- O **Evento Service** (em **Go**) gerencia a criação e atualização de eventos.  
    - Persiste dados no **DynamoDB**, garantindo escalabilidade.  
    - Usa **Redis** como cache para consultas rápidas.  
- O **Ingressos Service** (em **Go**) controla estoque, reservas e emissão de ingressos.  
    - Armazena dados transacionais em **EC2 PostgreSQL** (schema Ingressos).  
    - Também utiliza **Redis** para garantir performance.  
- A **Fila de Espera (SQS)** organiza o acesso de usuários em cenários de alta demanda.  

### 2.4 Compra & Pagamento

<div align="center">
<b>Figura 7 - Diagrama de Componentes (Compra & Pagamento)</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-compra.png" alt="Diagrama de Componentes Compra & Pagamento" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição:**  
- O **Compra Service** (em **Go**) orquestra a jornada de compra, validando disponibilidade e integrando com pagamentos.  
- O **Pagamento Service** (em **TypeScript/Node.js**) conecta provedores externos e gerencia status de transações.  
- O **DynamoDB** armazena os registros de compras e pagamentos.  
- O processamento assíncrono é suportado por:  
    - **Fila de Compra (SQS)** → garante ordem e consistência.  
    - **Fila de E-mails (SQS)** → utilizada para envio de ingressos digitais.  
- A função **AWS Lambda** envia os e-mails com ingressos e confirmações.  

### 2.5 Observabilidade & Infraestrutura AWS

<div align="center">
<b>Figura 8 - Diagrama de Componentes (Observabilidade & Infraestrutura)</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-observabilidade.png" alt="Diagrama de Componentes Observabilidade & Infraestrutura" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição:**  
- **Prometheus** coleta métricas dos microsserviços.  
- **Grafana** fornece dashboards e análises em tempo real.  
- **CloudWatch** centraliza logs e alertas de todo o ecossistema.  
- **EC2** hospeda os containers Docker dos microsserviços backend.  
- O **Kubernetes** garante orquestração, escalabilidade e alta disponibilidade.  


## 3. Linguagens e Tecnologias Utilizadas

#### 3.1 Frontend (Web)
* **Linguagem/Framework:** React + TypeScript + TailwindCSS

#### 3.2 Backend
* **Microsserviços:**  
    - **Evento, Ingressos, Compra (Go)**  
    - **Pagamento (TypeScript/Node.js)**  
    - **Auth (Python)**  
    - **Send (Lambda - Go)**  
* **Orquestração:** Kubernetes sobre Docker  
* **API Gateway:** AWS API Gateway

#### 3.3 Bancos de Dados
* **PostgreSQL (EC2):** Schemas Auth e Ingressos  
* **DynamoDB:** Eventos, Compra e Pagamento  
* **Redis:** Cache e controle de filas

#### 3.4 Mensageria
* **Amazon SQS:** Fila de Espera, Fila de Compra, Fila de E-mails

#### 3.5 Observabilidade
* **CloudWatch:** Logs e métricas nativas da AWS  
* **Prometheus:** Métricas customizadas  
* **Grafana:** Dashboards

#### 3.6 Infraestrutura
* **AWS EC2:** Hospedagem de microsserviços  
* **AWS Route 53:** DNS e roteamento de tráfego  
* **AWS Lambda:** Processamento assíncrono de envio de e-mails  
* **AWS S3 :** Hospedagem do frontend

## 4. Diagrama de Implantação

O diagrama de implantação detalha a arquitetura de microsserviços e componentes AWS utilizados na plataforma Pulse Stage. Foram considerados dois cenários: observabilidade, mensageria e administração (interno) e o fluxo principal atualizado para o usuário final.


### 4.1 Diagrama de Implantação - Fluxo Principal Atualizado

<div align="center">
<b>Figura 10 - Implantação: Fluxo Principal Atualizado</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-implantacao-atualizado.png" alt="Diagrama de Implantação Fluxo Principal Atualizado" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição dos Nós e Componentes:**

- **Usuário / PC do Usuário:** Interage via navegador.
  - **Browser:** Interface web para acessar frontend.
- **AWS Route 53:** Gerencia DNS e roteamento para o frontend.
- **AWS S3 :** Hospeda o frontend (React + TS + Tailwind), fornecendo conteúdo estático e alta escalabilidade.
- **AWS API Gateway:** Recebe requisições do frontend e roteia para os microsserviços.
- **EC2 - Backend (Kubernetes Cluster):** Hospeda os microsserviços:
  - **Pagamento Service (TS)**
  - **Ingressos Service (Go)**
  - **Auth Service (Python)**
  - **Compra Service (Go)**
  - **Evento Service (Go)**
- **EC2 - PostgreSQL:** Banco relacional com dois schemas:
  - **Schema Auth:** Persistência de dados de autenticação e usuários.
  - **Schema Ingressos:** Controle de ingressos e estoque.
- **DynamoDB:** Persistência rápida e escalável para Compra, Pagamento e Evento.
- **Redis ElastiCache:** Cache e controle de filas em tempo real.

**Conexões principais:**
- Usuário acessa o frontend via Route 53 .
- Frontend comunica-se com API Gateway via HTTPS.
- API Gateway roteia requisições para microsserviços backend.
- Microsserviços interagem com bancos PostgreSQL, DynamoDB e Redis conforme necessidade.
- Compra Service utiliza Redis para filas de alta demanda.

### 4.2 Diagrama de Implantação - Observabilidade, Mensageria e Administração

<div align="center">
<b>Figura 9 - Implantação: Observabilidade, Mensageria e Administração</b><br>
<img src="../artefatos/assets/arquitetura-inicial/diagrama-implantacao-observabilidade.png" alt="Diagrama de Implantação Observabilidade" width="70%"><br>
<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

**Descrição dos Nós e Componentes:**

- **Admin / PC do Admin:** Usuário administrativo que acessa o sistema via SSH.
  - **Cliente SSH:** Interface de conexão segura.
- **Bastion Host (EC2):** Ponto seguro de entrada para acessar a rede privada.
- **EC2 - Backend (Kubernetes Cluster):** Hospeda os microsserviços backend.
- **EC2 - Observabilidade:** Contém Prometheus e Grafana para coleta e visualização de métricas.
  - **Prometheus:** Coleta métricas dos microsserviços.
  - **Grafana:** Visualiza dashboards a partir dos dados do Prometheus.
- **SQS (Filas de Compra, Espera, Email):** Gerencia processamento assíncrono.
- **Lambda - Envio de Email:** Função serverless que consome eventos da fila de e-mails.
- **CloudWatch:** Centraliza logs e métricas de todos os componentes.

**Conexões principais:**
- Microsserviços publicam eventos nas filas SQS.
- Lambda consome a fila de e-mails para envio automático.
- CloudWatch coleta logs/métricas do backend e Lambda.
- Prometheus consome métricas do CloudWatch e Grafana exibe dashboards.
- Admin acessa o backend via SSH passando pelo Bastion Host.


### 4.3 Justificativa da Arquitetura e Tecnologias

- **Microserviços:** Permitem escalabilidade independente, manutenção isolada e deployment contínuo.
- **Kubernetes:** Orquestra containers Docker, garantindo alta disponibilidade e escalabilidade.
- **PostgreSQL em EC2 com Schemas separados:** Reduz custo de RDS e mantém isolamento lógico entre Auth e Ingressos.
- **DynamoDB:** Garante alta performance para serviços com grande volume de operações (Eventos, Compra, Pagamento).
- **Redis ElastiCache:** Cache rápido e controle de filas para cenários de alta demanda.
- **S3 :** Frontend estático escalável e distribuído globalmente.
- **API Gateway:** Encaminha e protege requisições HTTP/REST do frontend para os microsserviços.
- **SQS + Lambda:** Processamento assíncrono eficiente de filas, garantindo consistência e performance.
- **Prometheus + Grafana + CloudWatch:** Monitoramento completo, métricas em tempo real, rastreabilidade e observabilidade.


### 4.4 Plano de Deploy – Roteiro Passo a Passo

Este roteiro descreve como realizar o deploy da plataforma Pulse Stage desde o início, considerando que você está com seu notebook pronto e acesso à AWS.
> Observação: O plano de deploy foi pensado em levantar a infraestrutura da aplicação pelo console da AWS, posteriormente será feito os códigos para levantar a infraestrutura via código.

1. **Acesso à AWS**
   - Abra seu navegador e entre na **AWS Management Console**.
   - Verifique se está na **região correta** onde os recursos serão criados.

2. **Criação do Backend**
   - Acesse o serviço **EC2** e clique em “Launch Instance”.
   - Escolha a imagem do sistema operacional (ex: Amazon Linux 2 ou Ubuntu).
   - Configure o tamanho da instância de acordo com a demanda esperada.
   - Configure **Security Groups** para liberar portas necessárias (SSH, HTTP/HTTPS).
   - Conecte-se via **SSH** à instância usando sua chave privada.
   - Faça o **git clone** do repositório do backend.
   - Instale dependências e configure o ambiente dos microsserviços (Node.js, Go, Python, Docker).
   - Instale e configure o **Kubernetes** diretamente na EC2.
   - Inicie os containers ou serviços localmente para teste.

3. **Configuração do Cluster Kubernetes na EC2**
   - Instale o **Kubernetes** na instância EC2 (utilize kubeadm, minikube ou outra abordagem adequada).
   - Configure os nós de trabalho conforme necessário (pode ser uma única instância ou múltiplas EC2).
   - Instale e configure o **kubectl** localmente para gerenciar o cluster.
   - Faça o **deploy dos microsserviços** no cluster via arquivos YAML ou Helm charts.

4. **Banco de Dados PostgreSQL**
   - Crie uma instância EC2 separada para o PostgreSQL.
   - Configure dois schemas: **Auth** e **Ingressos**.
   - Configure acesso seguro apenas para o backend.
   - Realize o **import de scripts iniciais** para criar tabelas e estruturas de dados.

5. **Frontend (S3 + Route 53)**
   - No console AWS, crie um **bucket S3** para armazenar o build do frontend.
   - Faça upload dos arquivos gerados pelo build React + TypeScript + Tailwind.
   - Configure o bucket S3 para hospedagem estática de site.
   - Configure **Route 53** para apontar o domínio diretamente para o bucket S3 (sem uso d).

6. **DynamoDB e Redis**
   - Crie as tabelas necessárias no **DynamoDB** para Compra, Pagamento e Evento.
   - Crie uma instância **Redis ElastiCache** para cache e filas em tempo real.

7. **Mensageria e Funções Serverless**
   - Configure as **filas SQS**: Compra, Espera e Email.
   - Crie a função **Lambda** para consumir a fila de Email e enviar ingressos.
   - Teste o fluxo assíncrono para garantir que mensagens são processadas corretamente.

8. **Observabilidade**
   - Configure **CloudWatch** para centralizar logs e métricas de todos os serviços.
   - Instale **Prometheus** na EC2 (onde está o Kubernetes) para coletar métricas customizadas.
   - Configure **Grafana** para criar dashboards conectados ao Prometheus.

9. **Acesso Administrativo**
   - Configure o **Bastion Host** (EC2) para permitir SSH seguro para a rede privada.
   - Teste o acesso administrativo aos microsserviços e bancos de dados.

10. **Testes Finais e Validação**
    - Acesse o frontend pelo navegador e teste o fluxo principal (navegação, login, compra, envio de ingresso).
    - Valide que os microsserviços estão interagindo corretamente com bancos de dados e filas.
    - Confira dashboards de métricas e logs para garantir que observabilidade está funcionando.

11. **Entrega e Monitoramento**
    - Documente o estado do deploy e configurações de acesso.
    - Configure alertas no CloudWatch/Grafana para monitoramento contínuo.
    - Confirme que o sistema está pronto para uso por organizadores e participantes.

> Este roteiro permite que um novo desenvolvedor ou DevOps realize o deploy da plataforma passo a passo, desde a criação de instâncias na AWS até o funcionamento completo do sistema Pulse Stage, utilizando Kubernetes instalado diretamente em EC2 e hospedagem estática do frontend via S3.

