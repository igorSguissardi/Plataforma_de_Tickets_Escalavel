# Arquitetura Final

Este documento descreve a infraestrutura da aplicação (deployada em AWS Cloud, com rede pública/privada, front-end em S3, Route53, ALB, cluster Kubernetes auto-escalável em EC2, serviços de aplicação conteinerizados, RDS, MemoryDB Redis, DynamoDB, SQS, Lambda para envio de e-mail e observabilidade com Prometheus/Grafana). Tem-se como objetivo explicar os componentes, justificar escolhas arquiteturais, mapear arquivos Kubernetes/Docker e descrever o plano de recuperação de falhas e mecanismos de resiliência.

## 1. Diagrama de implantação 

### 1.1 Visão geral da arquitetura

A aplicação está implantada na AWS com duas zonas lógicas de rede. Na Figura 1, pode-se conferir o diagrama de implantação da aplicação:

<div align="center">
<sub>Figura 1 - Diagrama de Implantação</sub>

<img src="../artefatos/assets/arquitetura-final/Diagrama de implantação v1.png">

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

A estruturação dos componentes é apresentada em linhas gerais a seguir:

* **Rede pública**
  * **AWS Route 53**: DNS autoritativo do domínio.
  * **AWS S3 (Front-end)**: arquivos estáticos do Front-end da aplicação servidos via S3 + CloudFront.
  * **Load Balancer (ALB)**: expõe o tráfego HTTP ao cluster/k8s ingress. Faz TLS termination, regras de roteamento e encaminha para serviços na rede privada.
  
* **Rede privada**
  * **Cluster Kubernetes**
    * **EC2 (Control Plane)**: Kube API Server, Scheduler, Controller Manager.
    * **Autoscaling Group (EC2 Workers)**: executa containers (Nginx, Auth, Tickets, Booking, Queue, Events, Payment).
    * **Prometheus / Grafana**: coleta métricas do cluster e aplicações; visualização e alertas.
  * **Serviços gerenciados AWS**
    * **RDS PostgreSQL** — banco relacional (JDBC) para dados transacionais (usuários, tickets, reservas). Deploy em Multi-AZ, snapshots automáticos e read replicas para escala de leitura.
    * **MemoryDB (Redis)** — cache in-memory para sessões, filas rápidas e locking distribuído (TCP).
    * **DynamoDB** — armazenamento NoSQL (event store, audit logs, estados imutáveis) acessado via SDK/API.
    * **SQS** — filas para processamento assíncrono (garante desacoplamento e durabilidade).
    * **Lambda (Email Sender)** — função serverless que consome SQS para envio de e-mails usando SendGrid.
  * **Observabilidade & Operações**: Prometheus (scraping) e Grafana (dashboards).

### 1.2 Justificativa técnica

Nesta seção está descrito o papel que cada componente tem na aplicação final, juntamente com a justificativa de sua escolha no contexto do projeto:

* **S3 + (CloudFront)**: armazena o Front-End da aplicação. Possui alto throughput, baixo custo, integração com Route53 e TLS, cache global para latência reduzida.
* **Route 53**: roteamento DNS, health checks, failover DNS.
* **ALB (Application Load Balancer)**: roteia tráfego HTTP, oferecendo integração nativa com target groups (pods via ingress controller). Sua função de distribuir a carga é um ponto central na alta disponibilidade da aplicação 

* **Kubernetes (conteinerização + orquestração)**: orquestra microserviços, gerencia ciclo de vida de containers (deployments, rollbacks), autoscaling a nível de pods (HPA) e nodes (cluster-autoscaler), isolamento por namespaces, RBAC e integração com CI/CD. O seu uso se deve ao fato de que ele padroniza deploys, facilita observabilidade e auto-recuperação de pods (pontos críticos numa arquitetura de alta disponibilidade).

* **Auto Scaling Group para workers**: escalonamento de nós com base em métricas, como uso de CPU, memória, utilização de pods. A integração com cluster-autoscaler permite ajustar nós conforme demanda de pods, removendo nós sub-utilizados ou criando novos conforme demanda.

* **RDS PostgreSQL**: optou-se por usar um banco de dados em RDS devido a consistência e relacionamentos fortes, backups automáticos e Multi-AZ failover, que reduz esforço operacional em comparação a PostgreSQL auto-gerenciado.

* **MemoryDB (ElastiCache/Redis)**: apresenta baixa latência para sessões/cache, locks distribuídos; 

* **DynamoDB**: apresenta alta durabilidade e escala, sendo bom para o serviço de eventos, por exemplo, que tem dados que exigem leitura massiva e baixa latência.

* **SQS + Lambda**: a combinação garante desacoplamento de fluxo, retry automático, DLQ (dead-letter queue) para mensagens com falha e implementação de envio de emails de forma assíncrona.

* **Prometheus/Grafana**: combinação serve para o acompanhamento de métricas. Enquanto o Prometheus scrapes endpoints instrumentados (aplicação e kube-components), o Grafana apresenta dashboards para gestão operacional do sistema.

* **Nginx (sidecar/ingress internal)**: serve como reverse-proxy local para os microserviços e para servir conteúdo local (expõe a rota `/health` para o verificador de integridade do grupo de destino).

## 2. Arquivos Kubernetes e Docker

### 2.1 Estrutura organizacional dos manifests

A aplicação possui uma estrutura hierárquica de manifests Kubernetes distribuída para facilitar manutenção e deployment. Os arquivos estão organizados principalmente em `apps/kubernetes/manifests/`, com subdivisões lógicas para configurações, infraestrutura e definições de serviços. Essa organização permite:

- Gerenciamento independente de diferentes aspectos da aplicação
- Atualização de configurações sem rebuild de imagens
- Facilidade na gestão de ambientes

### 2.2 Definição de namespaces

O arquivo `namespaces/namespaces.yaml` estabelece três namespaces fundamentais que segmentam logicamente os recursos do cluster:

- **backend**: concentra todos os microserviços da aplicação (auth, events, tickets, booking, payment), garantindo isolamento de recursos e facilitando aplicação de políticas de rede e RBAC.
- **monitoring**: dedicado exclusivamente aos componentes de observabilidade como Prometheus e Grafana, permitindo operação independente dos serviços de negócio.
- **ingress-system**: abriga os componentes responsáveis pelo roteamento de tráfego externo, incluindo o ingress controller e recursos relacionados ao ALB da AWS.

### 2.3 Configurações centralizadas

O arquivo `configs/database-config.yaml` centraliza todas as configurações críticas da aplicação através de ConfigMaps e Secrets:

- **ConfigMap `database-config`**: contém endpoints do RDS PostgreSQL, configurações do Redis MemoryDB, URLs das filas SQS e URLs internas para comunicação entre serviços.
- **Secret `database-secrets`**: armazena credenciais sensíveis como senhas de banco de dados e chaves da API Stripe, utilizando encoding base64 para proteção básica dos dados em repouso.

### 2.4 Deployments e services dos microserviços

O arquivo `all-services.yaml` define todos os deployments e services dos microserviços da aplicação:

- Cada serviço é configurado com múltiplas réplicas para alta disponibilidade
- O serviço de events possui 2 réplicas por padrão
- Deployments utilizam imagens hospedadas no Docker Hub sob o namespace `apenaswill`, facilitando versionamento e distribuição
- Services expõem os deployments internamente no cluster usando type ClusterIP, garantindo acesso apenas via ingress

### 2.5 Roteamento de tráfego externo

O arquivo `infrastructure/ingress/ingress.yaml` configura o AWS Application Load Balancer Controller para gerenciar tráfego externo:

- Annotations específicas da AWS definem o ALB como internet-facing com target-type IP
- O ingress implementa roteamento baseado em path, direcionando requisições para diferentes serviços conforme prefixos (`/auth`, `/events`, `/tickets`, `/booking`, `/payment`)
- Health checks apontam para o endpoint `/health` e utilizam o auth-service como serviço padrão para verificações de integridade
- Configurações de idle timeout e tags permitem melhor gerenciamento e monitoramento do load balancer

### 2.6 Dockerfiles dos microserviços

#### 2.6.1 Serviços implementados em Go

- **events**, **tickets** e **booking** utilizam Dockerfiles similares otimizados para aplicações Go
- Build estático com `CGO_ENABLED=0` para portabilidade máxima
- Processo de build inclui download de dependências, cópia do código fonte e compilação para binário Linux estático
- Estrutura single-stage adequada para Go
- Cada serviço expõe uma porta específica (events:8000, tickets:8001, booking:8002)

#### 2.6.2 Serviço implementado em Node.js

- **payment** utiliza abordagem multi-stage para otimizar tamanho da imagem final e tempo de build
- Primeiro estágio: `node:20-alpine` para build, instalando dependências e compilando TypeScript
- Segundo estágio: `node:20-slim` para produção, copiando apenas artefatos necessários
- Estratégia reduz tamanho da imagem final
- Exposição da porta 3001 diferencia o serviço

### 2.7 Configuração de observabilidade

O arquivo `prometheus.yml` define a configuração de scraping de métricas para todos os microserviços:

- Cada serviço é configurado como um job separado com targets específicos e paths de métricas customizados
- Auth-service utiliza o path `/api/auth/metrics`, demais serviços utilizam `/metrics`
- Intervalo de scraping de 15 segundos para monitoramento em tempo real
- Targets definidos usando nomes de serviço DNS internos

### 2.8 Relacionamento com componentes da arquitetura

- **ALB (Application Load Balancer)**: provisionado via annotations no ingress.yaml, roteia tráfego para pods nos workers do cluster Kubernetes
- **Serviços de aplicação**: existem como deployments no cluster, com imagens construídas a partir dos Dockerfiles correspondentes
- **RDS PostgreSQL** e **MemoryDB Redis**: referenciados via database-config.yaml, conectando pods aos serviços gerenciados da AWS
- **Prometheus**: coleta métricas dos pods via prometheus.yml, alimentando o sistema de observabilidade

### 2.9 Padrões arquiteturais identificados

- **Externalização de configurações** via ConfigMaps e Secrets, seguindo o padrão twelve-factor app
- **Service discovery** via DNS interno do Kubernetes, eliminando hardcoding de IPs e permitindo elasticidade na infraestrutura


## 3. Plano de recuperação de falhas (DR/Resiliência)

### 3.1 Metas e definições

Aqui estão descritas definições para o plano de recuperação de falhas:

* **RTO (Recovery Time Objective)**:
  * Serviços stateless (Auth, Payment): < 5 min (depende do auto-scale e rede).
  * Banco relacional (RDS): < 15 min (failover Multi-AZ automático).
* **RPO (Recovery Point Objective)**:

  * RDS (binlogs): < 1 min com WAL; snapshots periódicos com retenção.
  * DynamoDB: ponto-no-tempo (PITR) ativado — RPO muito baixo.

### 3.2 Estratégias de replicação e redundância

* **RDS PostgreSQL**
  * Ativar **Multi-AZ** para failover automático.
  * Criar **Read Replicas** (cross-AZ ou cross-region) para leitura e para promover em caso de desastre na primária.
  * Snapshots automáticos e retention policy; backup retention ≥ 7 dias (ajustar conforme requisito).
  * Testar failover periodicamente.

* **MemoryDB / ElastiCache**

  * Enable Multi-AZ, cluster mode, snapshots automáticos.
  * Client libraries com fallback para endpoints de réplica em caso de falha.

* **DynamoDB**

  * Ativar **Point-in-time recovery (PITR)**.
  * **Global Tables** para replicação cross-region (quando necessário RTO baixo e tolerância a desastres regionais).

* **SQS**

  * Mensagens persistidas durablemente; configurar **DLQ** para mensagens com falha e retenção suficiente.

* **ECR**

  * Repositório de imagens replicado (cross-region replication) para acelerar recuperação em outra região.

* **Cluster Kubernetes**

  * **Control Plane HA:** (se self-managed) replicar masters em AZs distintas; melhor usar **EKS** (manage control plane HA).
  * **Workers / Nodes:** Autoscaling groups com múltiplas AZs; cluster-autoscaler reconcilia pods quando novos nodes entram.
  * **Pod Disruption Budgets (PDB)** e `replicas >= 2` para componentes críticos.
  * **Deployments** com `readinessProbe`/`livenessProbe` para reiniciar pods com falha.

### 3.3 Fallbacks automáticos e padrões de tolerância

* **Circuit Breaker + Retries + Backoff**

  * Implementar circuit breakers (resilience4j, Hystrix-style) ao chamar serviços externos (RDS, DynamoDB, SendGrid) para evitar cascata de falhas.
  * Retry com jitter e exponential backoff.

* **Cache como fallback**

  * Em leitura: se RDS indisponível temporariamente, servir conteúdo cacheado do Redis (MemoryDB) quando apropriado.
  * Sessões e tokens armazenados em Redis com TTL.

* **Fila para desacoplamento**

  * Processos temporariamente indisponíveis → mensagens enfileiradas em SQS para processamento posterior.

* **Degradação graciosa**

  * Ex.: se serviço de recomendação cair, a aplicação entrega a funcionalidade básica sem recomendações, em vez de queda total.

### 3.4 Reinicialização de containers e recuperação automática

* **Liveness/Readiness Probes**

  * Liveness: reinicia container caso esteja em estado inválido.
  * Readiness: remove do Service / Ingress até recuperar.
* **RestartPolicy e Deployments**

  * `restartPolicy: Always` padrão; Kubelet reexecução de containers falhos.
* **Pod Disruption Budget (PDB)**

  * Garante mínimo de réplicas em manutenção planejada.
* **Cluster Autoscaler**

  * Cria nós adicionais se pods não podem ser agendados; em caso de nó problemático, pods são re-agendados em outros nós.
* **Node Auto-Healing**

  * AWS Auto Scaling substitui nós com problemas (health checks do ASG).

## 3.5 Contingência para falhas críticas

### 3.5.1 Falha do banco relacional (RDS)

* **Causa:** perda da instância primária/AZ.
* **Proteção:** Multi-AZ failover automático.
* **Plano de recuperação manual:** promover read replica (se disponível), restaurar snapshot para nova instância, atualizar endpoints nos secrets/config.
* **Runbook resumido:**

  1. Verificar Event Log do RDS e CloudWatch.
  2. Se failover automático não ocorreu, promover Read Replica.
  3. Atualizar secrets no K8s (se endpoint mudou) e redeploy rolling (se necessário).
  4. Checar integridade da aplicação.

#### 3.5.2 Falha regional (região AWS comprometida)

* **Proteção:** Cross-region replicas (RDS read-replica cross-region, DynamoDB Global Tables, ECR replication).
* **Plano:** ativar ambiente de recuperação em outra região (infra como código via Terraform), promover replicas cross-region, apontar DNS (Route53 failover) para a nova região.
* **RTO/RPO** dependem da replicação escolhida; esse é o cenário mais custoso.

#### 3.5.3 Falha do cluster Kubernetes (control plane)

* **Proteção:** controle plane HA (EKS preferível) ou múltiplos masters across AZ.
* **Plano de recuperação:** restaurar control plane (ou criar cluster EKS e re-aplicar manifests); recuperar imagens do ECR, restaurar secrets, re-aplicar Kustomize/Helm charts.
* **Recomenda-se** ter um *bootstrap script* ou pipeline IaC (Terraform + Helmfile) para rebuild do cluster o mais rápido possível.

#### 3.5.4 Falha do serviço de e-mail (SendGrid)

* **Proteção:** Lambda isolada, retries e DLQ do SQS.
* **Fallback:** armazenar notificações em tabela DynamoDB para reprocessamento manual; disco de mensagens e notificar via outros canais (SMS via outro provider) se crítico.

### 3.6 Backups, testes e procedimentos operacionais

* **Backups**

  * RDS snapshots diários + PITR (binlog).
  * Redis snapshots (MemoryDB) com retenção.
  * DynamoDB PITR.
  * ECR: replicação cross-region & imagem imutável (tags imutáveis).
* **Testes de DR**

  * Testar failover RDS e restaurar snapshots trimestralmente.
  * Simular indisponibilidade de uma AZ (chaos experiments) e validar PDB/HPA/autoscaler.
* **Alerting / Runbooks**

  * Métricas e alertas configurados em Prometheus + Alertmanager integrados a um canal de on-call (Slack / PagerDuty).
  * Runbooks versionados (playbooks) com passos de recuperação claros e contatos de escalonamento.

### 3.7 Segurança e acesso em DR

* **Secrets:** usar AWS Secrets Manager ou KMS-encrypted Kubernetes Secrets.
* **IAM:** políticas minimamente necessárias; roles para pods via IRSA (se EKS).
* **Network:** Security Groups, subnets privadas para RDS/MemoryDB; VPC endpoints para S3 e DynamoDB para tráfego interno.

#   # 4. Conclusão

A arquitetura proposta combina:

* **Containers + Kubernetes** para orquestração, resiliência e facilidade de deploy;
* **Serviços gerenciados da AWS** (RDS, MemoryDB, DynamoDB, SQS, Lambda) para reduzir custo operacional e garantir durabilidade;
* **Design desacoplado** (filas, caches e fallbacks) para evitar falhas em cascata;
* **Monitoramento e automação** (Prometheus/Grafana, CI/CD, IaC) para observabilidade e recuperabilidade.
