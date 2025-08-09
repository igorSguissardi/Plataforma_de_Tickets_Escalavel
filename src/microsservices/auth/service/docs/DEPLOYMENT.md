# 🚀 Guia de Deploy e Produção

Este documento descreve como fazer o deploy do microserviço de autenticação em diferentes ambientes de produção.

## 📋 Índice

- [Pré-requisitos](#-pré-requisitos)
- [Ambientes](#-ambientes)
- [Deploy com Docker](#-deploy-com-docker)
- [Deploy no Kubernetes](#-deploy-no-kubernetes)
- [Deploy na AWS](#-deploy-na-aws)
- [Deploy no Heroku](#-deploy-no-heroku)
- [Configuração de Produção](#-configuração-de-produção)
- [Monitoramento](#-monitoramento)
- [Backup e Recuperação](#-backup-e-recuperação)
- [Segurança](#-segurança)
- [Troubleshooting](#-troubleshooting)

## ✅ Pré-requisitos

### Requisitos de Sistema

- **Python**: 3.11+
- **PostgreSQL**: 15+
- **Redis**: 7+ (opcional, para cache)
- **Docker**: 24+ (para containerização)
- **Kubernetes**: 1.28+ (para orquestração)

### Ferramentas Necessárias

```bash
# Instalar ferramentas de deploy
pip install gunicorn uvicorn[standard]
pip install prometheus-client
pip install structlog
```

## 🌍 Ambientes

### Estrutura de Ambientes

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Development │    │   Staging   │    │ Production  │
│             │    │             │    │             │
│ - Local DB  │    │ - Cloud DB  │    │ - Cloud DB  │
│ - Debug On  │    │ - SSL/TLS   │    │ - SSL/TLS   │
│ - Hot Reload│    │ - Monitoring│    │ - Monitoring│
└─────────────┘    └─────────────┘    └─────────────┘
```

### Configuração por Ambiente

#### Development (.env.dev)
```bash
# Desenvolvimento
DEBUG=true
LOG_LEVEL=DEBUG
DATABASE_URL=postgresql://postgres:password@localhost/auth_dev
SECRET_KEY=dev-secret-key-change-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=60
ALLOWED_HOSTS=localhost,127.0.0.1
```

#### Staging (.env.staging)
```bash
# Homologação
DEBUG=false
LOG_LEVEL=INFO
DATABASE_URL=postgresql://user:pass@staging-db:5432/auth_staging
SECRET_KEY=${SECRET_KEY}
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALLOWED_HOSTS=staging.api.company.com
REDIS_URL=redis://staging-redis:6379
```

#### Production (.env.prod)
```bash
# Produção
DEBUG=false
LOG_LEVEL=WARNING
DATABASE_URL=${DATABASE_URL}
SECRET_KEY=${SECRET_KEY}
ACCESS_TOKEN_EXPIRE_MINUTES=15
ALLOWED_HOSTS=api.company.com
REDIS_URL=${REDIS_URL}
SENTRY_DSN=${SENTRY_DSN}
```

## 🐳 Deploy com Docker

### Dockerfile Otimizado

```dockerfile
# Dockerfile.prod
FROM python:3.11-slim

# Instalar dependências do sistema
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Criar usuário não-root
RUN useradd --create-home --shell /bin/bash auth
WORKDIR /home/auth

# Copiar requirements primeiro (cache layer)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código da aplicação
COPY --chown=auth:auth . .

# Mudar para usuário não-root
USER auth

# Expor porta
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

# Comando de inicialização
CMD ["gunicorn", "main:app", "-w", "4", "-k", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8000"]
```

### Docker Compose para Produção

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  auth-api:
    build:
      context: .
      dockerfile: Dockerfile.prod
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      - SECRET_KEY=${SECRET_KEY}
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./db/init.sql:/docker-entrypoint-initdb.d/init.sql
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    volumes:
      - redis_data:/data

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - auth-api
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### Comandos de Deploy

```bash
# Build e deploy
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Verificar status
docker-compose -f docker-compose.prod.yml ps

# Ver logs
docker-compose -f docker-compose.prod.yml logs -f auth-api

# Escalar serviço
docker-compose -f docker-compose.prod.yml up -d --scale auth-api=3
```

## ☸️ Deploy no Kubernetes

### Namespace

```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: auth-service
```

### ConfigMap

```yaml
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: auth-config
  namespace: auth-service
data:
  DEBUG: "false"
  LOG_LEVEL: "INFO"
  ACCESS_TOKEN_EXPIRE_MINUTES: "15"
  ALLOWED_HOSTS: "api.company.com"
```

### Secret

```yaml
# k8s/secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: auth-secrets
  namespace: auth-service
type: Opaque
data:
  SECRET_KEY: <base64-encoded-secret>
  DATABASE_URL: <base64-encoded-db-url>
  REDIS_URL: <base64-encoded-redis-url>
```

### Deployment

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-api
  namespace: auth-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-api
  template:
    metadata:
      labels:
        app: auth-api
    spec:
      containers:
      - name: auth-api
        image: company/auth-api:latest
        ports:
        - containerPort: 8000
        envFrom:
        - configMapRef:
            name: auth-config
        - secretRef:
            name: auth-secrets
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
```

### Service

```yaml
# k8s/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: auth-api-service
  namespace: auth-service
spec:
  selector:
    app: auth-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8000
  type: ClusterIP
```

### Ingress

```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: auth-api-ingress
  namespace: auth-service
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/rate-limit: "100"
spec:
  tls:
  - hosts:
    - api.company.com
    secretName: auth-api-tls
  rules:
  - host: api.company.com
    http:
      paths:
      - path: /auth
        pathType: Prefix
        backend:
          service:
            name: auth-api-service
            port:
              number: 80
```

### Deploy Script

```bash
#!/bin/bash
# deploy.sh

# Aplicar configurações
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml

# Verificar deploy
kubectl rollout status deployment/auth-api -n auth-service

# Verificar pods
kubectl get pods -n auth-service
```

## ☁️ Deploy na AWS

### ECS com Fargate

```yaml
# aws/task-definition.json
{
  "family": "auth-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "auth-api",
      "image": "account.dkr.ecr.region.amazonaws.com/auth-api:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "DEBUG",
          "value": "false"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:auth/database-url"
        },
        {
          "name": "SECRET_KEY",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:auth/secret-key"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/auth-api",
          "awslogs-region": "us-west-2",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": [
          "CMD-SHELL",
          "curl -f http://localhost:8000/health || exit 1"
        ],
        "interval": 30,
        "timeout": 5,
        "retries": 3,
        "startPeriod": 60
      }
    }
  ]
}
```

### CloudFormation Template

```yaml
# aws/cloudformation.yaml
AWSTemplateFormatVersion: '2010-09-09'
Description: 'Auth Service Infrastructure'

Parameters:
  VpcId:
    Type: AWS::EC2::VPC::Id
  SubnetIds:
    Type: List<AWS::EC2::Subnet::Id>
  
Resources:
  # Application Load Balancer
  LoadBalancer:
    Type: AWS::ElasticLoadBalancingV2::LoadBalancer
    Properties:
      Name: auth-api-alb
      Type: application
      Scheme: internet-facing
      Subnets: !Ref SubnetIds
      SecurityGroups:
        - !Ref ALBSecurityGroup

  # ECS Cluster
  ECSCluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: auth-service-cluster
      CapacityProviders:
        - FARGATE
        - FARGATE_SPOT

  # RDS Instance
  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      DBInstanceIdentifier: auth-db
      DBInstanceClass: db.t3.micro
      Engine: postgres
      EngineVersion: '15.3'
      AllocatedStorage: 20
      StorageType: gp2
      MasterUsername: postgres
      MasterUserPassword: !Ref DatabasePassword
      VPCSecurityGroups:
        - !Ref DatabaseSecurityGroup
      DBSubnetGroupName: !Ref DatabaseSubnetGroup

Outputs:
  LoadBalancerDNS:
    Description: 'Load Balancer DNS Name'
    Value: !GetAtt LoadBalancer.DNSName
    Export:
      Name: !Sub '${AWS::StackName}-LoadBalancerDNS'
```

## 📊 Deploy no Heroku

### Procfile

```bash
# Procfile
web: gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT
worker: python worker.py
release: python scripts/migrate.py
```

### app.json

```json
{
  "name": "Auth Service",
  "description": "Microserviço de Autenticação",
  "image": "heroku/python",
  "repository": "https://github.com/company/auth-service",
  "keywords": ["python", "fastapi", "auth"],
  "env": {
    "SECRET_KEY": {
      "description": "Secret key for JWT tokens",
      "generator": "secret"
    },
    "DEBUG": {
      "description": "Debug mode",
      "value": "false"
    }
  },
  "addons": [
    "heroku-postgresql:hobby-dev",
    "heroku-redis:hobby-dev"
  ],
  "buildpacks": [
    {
      "url": "heroku/python"
    }
  ]
}
```

### Deploy Commands

```bash
# Login no Heroku
heroku login

# Criar app
heroku create auth-service-prod

# Adicionar add-ons
heroku addons:create heroku-postgresql:hobby-basic
heroku addons:create heroku-redis:hobby-dev

# Configurar variáveis
heroku config:set SECRET_KEY=your-secret-key
heroku config:set DEBUG=false

# Deploy
git push heroku main

# Executar migrações
heroku run python scripts/migrate.py

# Ver logs
heroku logs --tail
```

## ⚙️ Configuração de Produção

### Gunicorn Configuration

```python
# gunicorn.conf.py
import multiprocessing

# Server socket
bind = "0.0.0.0:8000"
backlog = 2048

# Worker processes
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "uvicorn.workers.UvicornWorker"
worker_connections = 1000
max_requests = 1000
max_requests_jitter = 50
preload_app = True

# Timeout
timeout = 30
keepalive = 2

# Logging
accesslog = "-"
errorlog = "-"
loglevel = "info"
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" %(D)s'

# Process naming
proc_name = 'auth-api'

# Server mechanics
daemon = False
pidfile = '/tmp/gunicorn.pid'
user = 'auth'
group = 'auth'
tmp_upload_dir = None

# SSL
keyfile = None
certfile = None
```

### Nginx Configuration

```nginx
# nginx.conf
upstream auth_api {
    server auth-api:8000;
}

server {
    listen 80;
    server_name api.company.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.company.com;

    # SSL Configuration
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain application/json application/javascript text/css;

    location /auth {
        proxy_pass http://auth_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts
        proxy_connect_timeout 5s;
        proxy_send_timeout 10s;
        proxy_read_timeout 10s;
    }

    location /health {
        proxy_pass http://auth_api/health;
        access_log off;
    }
}
```

## 📈 Monitoramento

### Health Check Endpoint

```python
# main.py - adicionar endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint para load balancers."""
    try:
        # Verificar conexão com banco
        async with get_db() as db:
            await db.execute("SELECT 1")
        
        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0",
            "database": "connected"
        }
    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=f"Service unhealthy: {str(e)}"
        )
```

### Prometheus Metrics

```python
# monitoring.py
from prometheus_client import Counter, Histogram, generate_latest
from fastapi import Request
import time

# Métricas
REQUEST_COUNT = Counter(
    'http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status']
)

REQUEST_DURATION = Histogram(
    'http_request_duration_seconds',
    'HTTP request duration',
    ['method', 'endpoint']
)

# Middleware
@app.middleware("http")
async def prometheus_middleware(request: Request, call_next):
    start_time = time.time()
    
    response = await call_next(request)
    
    duration = time.time() - start_time
    
    REQUEST_COUNT.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()
    
    REQUEST_DURATION.labels(
        method=request.method,
        endpoint=request.url.path
    ).observe(duration)
    
    return response

@app.get("/metrics")
async def metrics():
    return Response(generate_latest(), media_type="text/plain")
```

### Logging Estruturado

```python
# logging_config.py
import structlog
import logging

def setup_logging():
    structlog.configure(
        processors=[
            structlog.stdlib.filter_by_level,
            structlog.stdlib.add_logger_name,
            structlog.stdlib.add_log_level,
            structlog.stdlib.PositionalArgumentsFormatter(),
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.processors.StackInfoRenderer(),
            structlog.processors.format_exc_info,
            structlog.processors.UnicodeDecoder(),
            structlog.processors.JSONRenderer()
        ],
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

# Usar nos services
logger = structlog.get_logger()

async def create_user(user_data):
    logger.info("Creating user", email=user_data.email, user_id=str(user.user_id))
    # ... lógica
    logger.info("User created successfully", user_id=str(user.user_id))
```

## 🔐 Segurança

### Checklist de Segurança

- [ ] **HTTPS obrigatório** em produção
- [ ] **Rate limiting** configurado
- [ ] **CORS** restritivo
- [ ] **Headers de segurança** configurados
- [ ] **Secrets** não commitados
- [ ] **Database** com SSL
- [ ] **Logs** sem informações sensíveis
- [ ] **Tokens** com expiração curta
- [ ] **Backup** automático
- [ ] **Monitoramento** ativo

### Secrets Management

```bash
# AWS Secrets Manager
aws secretsmanager create-secret \
    --name "auth-service/database-url" \
    --description "Database URL for auth service" \
    --secret-string "postgresql://user:pass@host:5432/db"

# Kubernetes Secrets
kubectl create secret generic auth-secrets \
    --from-literal=SECRET_KEY=your-secret-key \
    --from-literal=DATABASE_URL=postgresql://user:pass@host:5432/db \
    -n auth-service
```

## 📦 Backup e Recuperação

### Backup Automático

```bash
#!/bin/bash
# backup.sh

# Backup do banco
pg_dump $DATABASE_URL | gzip > backup-$(date +%Y%m%d-%H%M%S).sql.gz

# Upload para S3
aws s3 cp backup-*.sql.gz s3://company-backups/auth-service/

# Manter apenas últimos 30 backups
find . -name "backup-*.sql.gz" -mtime +30 -delete
```

### Plano de Recuperação

1. **RTO (Recovery Time Objective)**: 15 minutos
2. **RPO (Recovery Point Objective)**: 1 hora
3. **Backup frequência**: A cada 4 horas
4. **Testes de recuperação**: Mensais

## 🔍 Troubleshooting

### Comandos Úteis

```bash
# Verificar logs
docker logs auth-api
kubectl logs deployment/auth-api -n auth-service

# Verificar recursos
docker stats
kubectl top pods -n auth-service

# Conectar ao container
docker exec -it auth-api bash
kubectl exec -it pod/auth-api-xxx -n auth-service -- bash

# Verificar conectividade
curl -f http://localhost:8000/health
curl -k https://api.company.com/auth/health
```

### Problemas Comuns

#### 1. Alta Latência
```bash
# Verificar conexões do banco
SELECT count(*) FROM pg_stat_activity;

# Verificar queries lentas
SELECT query, mean_time FROM pg_stat_statements ORDER BY mean_time DESC;
```

#### 2. Memory Leaks
```bash
# Verificar uso de memória
docker stats --no-stream
free -h

# Perfil de memória
python -m memory_profiler main.py
```

#### 3. Database Connection Issues
```bash
# Testar conexão
psql $DATABASE_URL -c "SELECT 1"

# Verificar pool de conexões
SELECT * FROM pg_stat_database WHERE datname = 'auth_db';
```

---

## 📝 Conclusão

Este guia fornece uma base sólida para o deploy do microserviço de autenticação em produção. Lembre-se de:

- **Testar** em ambiente de staging primeiro
- **Monitorar** métricas após deploy
- **Manter** backups atualizados
- **Documentar** mudanças e incidentes
- **Revisar** segurança regularmente

Para suporte adicional, consulte a documentação específica de cada plataforma ou entre em contato com a equipe de DevOps.
