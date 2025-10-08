# Inteli - Instituto de Tecnologia e Liderança 

<div style="display: flex; justify-content: center; align-items: center; gap: 20px;">
    <a href="https://www.inteli.edu.br/">
        <img src="assets/readme/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" height="80">
    </a>
</div>

# Plataforma de Alta Escalabilidade e Desempenho para Vendas de Ingressos

## Grupo 2

## Integrantes: 
<div align="center">
  <table>
    <tr>
      <td align="center"><a href="https://www.linkedin.com/in/guilhermelopescarvalho/"><img style=""src="assets/readme/Guilherme_Lopes_de_Carvalho.jpg" alt="" width="100px"><br><sub><b>Guilherme Carvalho</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/hbarone/"><img style="" src="assets/readme/henrique.jpg" alt="" width="100px"/><br><sub><b> Henrique Barone</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/igor-passo/"><img width="100px" style="" src="assets/readme/igor.jpg" alt=""/><br><sub><b>Igor Oliveira</b></sub></a></td>
       <td align="center"><a href="https://www.linkedin.com/in/jonathanteoalves/"><img style="" width="100px" src="assets/readme/jonathan_alves.jpg"  alt=""/><br><sub><b>Jonathan Alves</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/lucasmaga00/"><img style="" width="100px" src="assets/readme/lucas.jpg" alt=""/><br><sub><b>Lucas Rodrigues</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/marcoruas/"><img style="" width="100px" src="assets/readme/Marco Ruas Sales Peixoto.jpg" alt=""/><br><sub><b>Marco Peixoto</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/wildis-filho/"><img style="" width="100px" src="assets/readme/will.jpg" alt=""/><br><sub><b>Wildisley Filho</b></sub></a></td>
    </tr>
  </table>
</div>

## Professores:
### Orientador 
- <a href="https://www.linkedin.com/in/anacristinadossantos/">Ana Cristina dos Santos</a>

### Instrutores
- [André Godoi](https://www.linkedin.com/in/andregodoichiovato/)
- [Filipe Gonçalves](https://www.linkedin.com/in/filipe-gon%C3%A7alves-08a55015b/)
- [Francisco Escobar](https://www.linkedin.com/in/francisco-escobar/)
- [Lisane Valdo](https://www.linkedin.com/in/lisane-valdo/)
- [Rodolfo Goya](https://www.linkedin.com/in/rodolfo-goya-6ab187/)
- [Tomaz Sasaki](https://www.linkedin.com/in/tmsasaki/)

## 📝 Descrição do projeto

&ensp; A PulseStage enfrenta instabilidades no sistema de suas aplicações durante picos de acesso na abertura de vendas de ingressos, resultando em quedas de sistema e lentidão, o que causa perdas de receita. O projeto tem como objetivo entregar uma nova arquitetura baseada em microsserviços, containers (Docker), orquestrada com Kubernetes e hospedado em nuvem, garantindo escalabilidade, segurança e uma experiência de compra estável e confiável para os usuários finais.

## 📁 Estrutura de pastas

Dentre os arquivos presentes na raiz do projeto, definem-se:

- <b>readme.md</b>: arquivo que serve como guia e explicação geral sobre o projeto (o mesmo que você está lendo agora);

- <b>apps</b>: todas as aplicações do projeto, como os algoritmos utilizados e a aplicação Web;

- <b>artefatos</b>: documentos do projeto produzidos como entregas técnicas acadêmicas pelos alunos;

- <b>slides</b>: apresentações feitas pelo grupo ao decorrer das sprints.

- <b>Assets</b>: aqui estão os arquivos relacionados a parte gráfica do projeto, como, as imagens e vídeos que os representam.

## 💻 Execução dos Projetos

### Execução local

Para realizar a execução local do projeto, existem duas maneiras: via Github Codespaces ou via Docker (localmente na sua máquina). Ambos seguem passo a passo similares, mas o Codespaces oferece um ambiente pré-configurado na nuvem, enquanto o Docker local exige a instalação de ferramentas na sua máquina. Siga as instruções de setup conforme sua preferência.

#### Setup Codespaces

O primeiro passo é criar um ambiente no Codespaces.  
Para isso, acesse o repositório por meio do link:  
[https://github.com/Inteli-College/2025-2A-T11-CC07-G02/tree/main](https://github.com/Inteli-College/2025-2A-T11-CC07-G02/tree/main)  
e crie o ambiente conforme ilustrado na imagem abaixo:

<p align="center">
  <img src="assets/readme/codespaces.png" alt="Criando ambiente no Codespaces" width="600px">
</p>

Após clicar no botão, você será direcionado para o Codespaces do GitHub.

#### Setup Docker (local)

O primeiro passo é garantir que você tenha o Docker instalado na sua máquina. Caso ainda não tenha, siga as instruções no [site oficial.](https://docs.docker.com/desktop/?_gl=1*uc82p0*_gcl_au*OTQ1MjczNTkuMTc1OTg2OTE3Nw..*_ga*MTQ5MjU5NzgyOS4xNzU5ODY4OTQ5*_ga_XJWPQMJYHQ*czE3NTk4Njg5NDgkbzEkZzEkdDE3NTk4NjkxODMkajMwJGwwJGgw)

Após a instalação, baixe o repositório do projeto para sua máquina ou faça um fork do mesmo. Para isso, acesse o repositório por meio do link: [https://github.com/Inteli-College/2025-2A-T11-CC07-G02/tree/main](https://github.com/Inteli-College/2025-2A-T11-CC07-G02/tree/main).

No site, clique no botão "Code" e depois em "Download ZIP" para baixar o repositório. Após o download, extraia o conteúdo do arquivo ZIP para uma pasta de sua preferência.

#### Configuração dos arquivos .env

Com o repositório aberto no Codespaces ou em uma IDE na sua máquina, o próximo passo é criar os arquivos `.env` necessários para a execução dos containers Docker. Esses arquivos armazenam variáveis de ambiente essenciais para a configuração dos serviços.

- apps/fullstack/backend/auth/service/.env

```env
# .env para microsserviço de autenticação
# Banco de Dados
DATABASE_URL=postgresql://auth_app:authpassword@10.0.10.45:5432/auth_db
DATABASE_ECHO=False

# Segurança JWT
SECRET_KEY=troque-esta-chave-no-producao
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Email
EMAIL_FROM=seuemail@dominio.com
EMAIL_PASSWORD=sua_senha_de_email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTPORT=8084

# CORS
ALLOWED_ORIGINS=*

# Segurança de Senha
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=True
PASSWORD_REQUIRE_LOWERCASE=True
PASSWORD_REQUIRE_NUMBERS=True
PASSWORD_REQUIRE_SPECIAL=False

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
LOGIN_RATE_LIMIT_PER_MINUTE=5

# Logging
LOG_LEVEL=INFO
LOG_FORMAT=%(asctime)s - %(name)s - %(levelname)s - %(message)s

P_USE_TLS=True

# Reset de Senha
PASSWORD_RESET_TOKEN_EXPIRE_HOURS=1
FRONTEND_URL=http://localhost:3000

# Aplicação
APP_NAME=Sistema de Autenticação
APP_VERSION=2.0.0
DEBUG=False
ENVIRONMENT=development

# API
API_V1_PREFIX=/api/auth
HOST=0.0.0.0

```
- apps/fullstack/backend/booking/.env

```env
# Esse ENV é vazio
```

- apps/fullstack/backend/events/.env

```env
# Adicionar CLI da AWS
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
AWS_SESSION_TOKEN=


TICKETS_SERVICE_URL=http://tickets_service:8001/createTickets
```

- apps/fullstack/backend/payment/.env

```env
# Stripe
STRIPE_API_KEY=ADICIONAR A CHAVE DA SUA CONTA STRIPE

# JWT
JWT_SECRET=senha-secreta-jwt

# SQS
SQS_PRODUCER_NAME=ticketsProducer1
SQS_QUEUE_URL=https://ENDPOINT DO SQS/send-tickets
SQS_REGION=ADICIONAR CONFORME SUA REGIÃO DA AWS
```

- apps/fullstack/backend/tickets/.env

```env
DB_HOST=postgres_tickets
DB_USER=tickets_app
DB_PASSWORD=ticketspassword
DB_NAME=tickets_db
DB_PORT=5432
DB_SSLMODE=disable
```

- apps/fullstack/backend/queue-service/.env

```env
JWT_QUEUE_SECRET=ADICIONAR A SENHA SECRETA PARA O JWT
REDIS_HOST=redis
REDIS_PORT=6379
```

Após os arquivos `.env` terem sido criados, execute o seguinte comando no terminal:

```bash
cd apps
docker-compose up -d --build
```

Com isso, os containers serão iniciados e a aplicação estará rodando localmente. Você pode acessar a aplicação através do endereço `http://localhost:3000` ou a URL disponível no Codespaces na aba Ports do terminal no seu navegador.

### Execução na AWS

#### Pré-requisitos

- Conta AWS com permissões para criar: VPC, EC2, IAM, EKS, RDS, ElastiCache, S3, SQS, CloudWatch, ECR. Recomendado usar uma conta de testes/infraestrutura de dev.
- AWS CLI instalado e configurado (`aws configure`) com um usuário que tenha as permissões acima.
- Terraform 1.4+ instalado.
- Docker instalado localmente.
- kubectl, eksctl (opcional), helm instalados.

#### Provisionar infra com Terraform

1. Entre na pasta `apps/infra/` e inicialize o Terraform:
```bash
cd apps/infra
terraform init
```

2. Reveja o plano:
```bash
terraform plan -out plan.tfplan -var="aws_region=us-east-1"
```

3. Aplique o plano (isso levará vários minutos — EKS, RDS etc. são demorados):
```bash
terraform apply "plan.tfplan"
# ou diretamente
terraform apply -var="aws_region=us-east-1"
```

4. Ao final, copie os outputs (especialmente `cluster_name` e `cluster_endpoint`). Você também pode salvar o kubeconfig localmente:
```bash
aws eks update-kubeconfig --region $(terraform output -raw region) --name $(terraform output -raw cluster_name)
# ou, se usar o module eks que já criou o kubeconfig, use terraform output para extrair dados
```

#### Build & push Docker → ECR (após infra criada)

1. Autentique no ECR (substitua com sua conta e região):
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
```

2. Para cada serviço, por exemplo `auth`:
```bash
cd apps/fullstack/backend/auth/service
docker build -t pulsestage-auth:latest .
docker tag pulsestage-auth:latest <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/pulsestage-auth:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/pulsestage-auth:latest
```

Repita para `events`, `payment`, `tickets`, e para o `frontend` (ajuste Dockerfile build de produção).
> Dica: use scripts `build_push.sh` para automatizar.

Exemplo de `build_push.sh`:
```bash
#!/bin/bash
set -e
AWS_ACCOUNT_ID="$1"
REGION="us-east-1"
SERVICES=("frontend" "auth" "events" "payment" "tickets")

for svc in "${SERVICES[@]}"; do
  docker build -t ${svc} ./apps/fullstack/${svc} || true
  docker tag ${svc}:latest ${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/pulsestage-${svc}:latest
  docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/pulsestage-${svc}:latest
done
```

#### Deploy Kubernetes (EKS) + manifests

1. Garanta que `kubectl` está apontando para o cluster EKS (veja passo 4):
```bash
kubectl get nodes
```

2. Extraia `kubernetes.zip` e aplique os manifests (ou use Helm charts, se existirem):
```bash
unzip kubernetes.zip -d kubernetes
kubectl apply -f kubernetes/
```

3. Substitua imagens nos manifests para os URLs do ECR (terraform output `ecr_repositories`), por exemplo em `deployment.yaml`:
```yaml
spec:
  containers:
  - name: auth
    image: <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/pulsestage-auth:latest
```
Se preferir, use Kustomize ou Helm templatizado para substituir imagens por variáveis.

4. Configure Secrets (use AWS Secrets Manager + External Secrets Operator ou kubernetes secrets):
- Recomendo usar **External Secrets Operator** (ESO) ou **Secrets Store CSI** para sincronizar Secrets Manager → Kubernetes Secrets com segurança.
- Alternativa simples (dev): criar k8s secret com `.env` sensíveis:
```bash
kubectl create secret generic auth-env --from-literal=DATABASE_URL="postgresql://user:pass@host:5432/db"
```

5. Verifique pods, services e ingress:
```bash
kubectl get pods -A
kubectl get svc -A
kubectl get ingress -A
```

6. Se estiver usando `Service` tipo `LoadBalancer` para o frontend, obtenha o IP externo/hostname:
```bash
kubectl get svc -n default frontend-service -o wide
# ou
kubectl get svc -A
```

A URL pública será algo como:
```
http://<EXTERNAL-IP>   # ou hostname do ELB
```

#### Observabilidade (Prometheus + Grafana)

1. Instale Prometheus operator / kube-prometheus-stack via Helm:
```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm install prometheus prometheus-community/kube-prometheus-stack -n monitoring --create-namespace
```

2. Configure scrape targets (use o `prometheus.yml` que você enviou; se preferir, crie `ServiceMonitor` para cada serviço)

3. Instale Grafana (se não estiver incluído no stack):
```bash
helm install grafana grafana/grafana -n monitoring
kubectl get svc -n monitoring
kubectl port-forward svc/grafana 3000:80 -n monitoring
# Acesse: http://localhost:3000 (user: admin, senha: ver outputs do helm)
```

4. Configure dashboards (import templates ou crie painéis customizados para latência, throughput, erros/s, uso CPU/RAM).

#### Como acessar a aplicação e testes pós-deploy

1. Obtenha o serviço frontend (LoadBalancer):
```bash
kubectl get svc -n default
# procure frontend service com EXTERNAL-IP/hostname
```

2. Acesse: `http://<EXTERNAL-IP>` ou `http://<ALB-/NLB-hostname>`

3. Testes rápidos:
- Login/registro de usuário (crie um usuário de teste)
- Criar/visualizar evento
- Simular compra de ingresso (fluxo até o pagamento)
- Checar logs de backend para erros:
```bash
kubectl logs -f deployment/auth-deployment
kubectl logs -f deployment/payment-deployment
```

4. Verificar métricas no Grafana: latência, erros, throughput e uso de CPU/RAM.

## 🗃 Histórico de lançamentos
* 0.5.0 - 07/10/2025
    * [sprint 5] MVP Final.
* 0.4.0 - 25/09/2025
    * [sprint 4] Arquitetura Final da Solução.
* 0.3.0 - 11/09/2025
    * [sprint 3] Infraestrutura e Integração da Aplicação.
* 0.2.0 - 28/08/2025
    * [sprint 2] Desenvolvimento do Front-End e Back-End.
* 0.1.0 - 14/08/2025
    * [sprint 1] MVP Inicial da Aplicação.

## 📋 Licença/License

<a href="https://github.com/Inteli-College/2025-2A-T11-CC07-G02">Plataforma de Alta Escalabilidade e Desempenho para Vendas de Ingressos</a> © 2025 by <a href="https://github.com/Inteli-College/2025-2A-T11-CC07-G02">INTELI, Guilherme Lopes de Carvalho, Henrique Gomes Pitol Barone, Igor Paço Sguissardi de Oliveira, Jonathan Teodoro Alves,  Lucas Magalhães Castro Rodrigues, Marco Ruas Sales Peixoto, Wildisley José de Souza Filho</a> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International</a><img src="https://mirrors.creativecommons.org/presskit/icons/cc.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;"><img src="https://mirrors.creativecommons.org/presskit/icons/by.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;">