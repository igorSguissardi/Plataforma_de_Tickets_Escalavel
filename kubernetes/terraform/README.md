# 🚀 Kubernetes Infrastructure - Estrutura Simplificada

## 📋 O que mudou

### ❌ Estrutura Anterior (Complexa)
```
terraform/
├── autoscaling.tf        # ASG configuration
├── iam.tf               # IAM roles e policies
├── launch_template.tf   # EC2 launch template
├── network.tf           # VPC, subnets, routing
├── outputs.tf           # Terraform outputs
├── providers.tf         # Provider configuration
├── security.tf          # Security groups
├── variables.tf         # Input variables
└── worker_user_data.sh.tpl  # User data template
```

### ✅ Estrutura Nova (Simplificada)
```
terraform/
└── main.tf              # TUDO em um arquivo só!
```

## 🎯 Benefícios da Simplificação

1. **Facilidade**: Tudo em um arquivo, mais fácil de entender
2. **Manutenção**: Menos arquivos para gerenciar
3. **Visão Global**: Todas as configurações em um lugar
4. **Rápida Edição**: Não precisa navegar entre arquivos

## 📂 Organização do `main.tf`

```hcl
# =================================================================
# Section 1: Provider & Variables
# =================================================================
terraform { ... }
provider "aws" { ... }
variable "aws_region" { ... }
variable "vpc_cidr" { ... }
# ... outras variáveis

# =================================================================
# Section 2: Data Sources
# =================================================================
data "aws_availability_zones" "available" { ... }
data "template_file" "worker_user_data" { ... }

# =================================================================
# Section 3: VPC and Networking
# =================================================================
resource "aws_vpc" "this" { ... }
resource "aws_internet_gateway" "igw" { ... }
resource "aws_subnet" "public" { ... }
# ... outros recursos de rede

# =================================================================
# Section 4: Security Groups
# =================================================================
resource "aws_security_group" "k8s_controlplane" { ... }
resource "aws_security_group" "k8s_nodes" { ... }

# =================================================================
# Section 5: Launch Template and Auto Scaling
# =================================================================
resource "aws_launch_template" "k8s_worker_lt" { ... }
resource "aws_autoscaling_group" "k8s_workers_asg" { ... }

# =================================================================
# Section 6: Outputs
# =================================================================
output "vpc_id" { ... }
output "asg_name" { ... }
# ... outros outputs
```

## 🚚 Como os Arquivos São "Transportados" para os Workers

### 1. **Golden AMI (Pré-instalação)**
```bash
# No Packer, scripts são copiados para AMI
provisioner "file" {
  content     = "#!/bin/bash\n# Script content..."
  destination = "/opt/k8s-scripts/init-control-plane.sh"
}

provisioner "shell" {
  inline = [
    "sudo mv /tmp/init-control-plane.sh /opt/k8s-scripts/",
    "sudo chmod +x /opt/k8s-scripts/*.sh"
  ]
}
```

**Resultado**: Scripts ficam "gravados" na AMI em `/opt/k8s-scripts/`

### 2. **User Data (Execução no Boot)**
```bash
# Template inline no main.tf
data "template_file" "worker_user_data" {
  template = <<-EOF
#!/bin/bash
# Script que roda quando instância inicia
JOIN_CMD=$(aws ssm get-parameter --name "/k8s/join-command")
eval "$JOIN_CMD"
EOF
}
```

**Resultado**: Script executado automaticamente no boot da instância

### 3. **SSM Parameter Store (Dados Dinâmicos)**
```bash
# Control plane salva join command
aws ssm put-parameter \
    --name "/k8s/join-command" \
    --value "kubeadm join 10.0.1.100:6443 --token abc123..."

# Workers buscam o comando
JOIN_CMD=$(aws ssm get-parameter --name "/k8s/join-command")
```

**Resultado**: Dados compartilhados dinamicamente entre instâncias

## 🔄 Fluxo Completo

1. **Packer** cria Golden AMI com scripts em `/opt/k8s-scripts/`
2. **Terraform** cria infraestrutura usando a Golden AMI
3. **User Data** executa no boot e busca dados do SSM
4. **Workers** se conectam automaticamente ao cluster

## ⚙️ Comandos Principais

```bash
# Deploy da infraestrutura
terraform plan -var="ami_id=ami-055aa24d9df079035"
terraform apply -var="ami_id=ami-055aa24d9df079035"

# Verificar instâncias criadas
aws ec2 describe-instances --filters "Name=tag:Name,Values=k8s-worker"

# Ver logs das instâncias
aws logs describe-log-groups
```

## 📝 Variáveis Principais

| Variável | Padrão | Descrição |
|----------|---------|-----------|
| `aws_region` | us-east-1 | Região AWS |
| `vpc_cidr` | 10.0.0.0/16 | CIDR da VPC |
| `instance_type` | t3.medium | Tipo da instância |
| `asg_desired` | 2 | Número desejado de workers |
| `ami_id` | - | AMI ID (obrigatório) |

## 🎯 Próximos Passos

1. Criar instância de control plane
2. Configurar kubectl local
3. Deploy dos manifests Kubernetes
4. Configurar monitoramento

---

**Vantagem da estrutura simplificada**: Uma única fonte da verdade, mais fácil de entender e manter!