# Kubernetes com Auto Scaling Group na AWS

Esta solução cria um cluster Kubernetes escalável na AWS usando uma abordagem moderna de Infrastructure as Code (IaC). A arquitetura combina:

- **Packer** para criar uma AMI gold image pré-configurada com containerd, kubeadm e kubelet
- **Terraform** para provisionar toda a infraestrutura AWS necessária
- **Auto Scaling Group** para gerenciar worker nodes automaticamente
- **AWS SSM Parameter Store** para coordenação segura entre control plane e workers

## Como Funciona a Arquitetura

### 🏗️ Visão Geral da Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                     AWS Cloud                          │
│  ┌─────────────────────────────────────────────────────┤
│  │                  VPC (10.0.0.0/16)                  │
│  │                                                     │
│  │  ┌─────────────────┐    ┌─────────────────┐        │
│  │  │  Public Subnet  │    │  Public Subnet  │        │
│  │  │  10.0.1.0/24    │    │  10.0.2.0/24    │        │
│  │  │                 │    │                 │        │
│  │  │ ┌─────────────┐ │    │ ┌─────────────┐ │        │
│  │  │ │ Control     │ │    │ │   Worker    │ │        │
│  │  │ │ Plane       │ │    │ │   Nodes     │ │        │
│  │  │ │ (Manual)    │ │    │ │   (ASG)     │ │        │
│  │  │ └─────────────┘ │    │ └─────────────┘ │        │
│  │  └─────────────────┘    └─────────────────┘        │
│  │                                                     │
│  │           ┌─────────────────────────────┐           │
│  │           │    SSM Parameter Store      │           │
│  │           │   /k8s/join-command         │           │
│  │           │  (kubeadm join token)       │           │
│  │           └─────────────────────────────┘           │
│  └─────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────┘
```

### 🔄 Fluxo de Funcionamento

1. **Fase de Build (Packer)**:
   - Packer cria uma AMI gold image com todas as dependências do Kubernetes
   - A AMI inclui: containerd, kubeadm, kubelet, AWS CLI e SSM agent

2. **Fase de Provisionamento (Terraform)**:
   - Terraform cria toda a infraestrutura AWS: VPC, subnets, security groups, IAM roles
   - Launch Template é configurado com a AMI criada pelo Packer
   - Auto Scaling Group usa o Launch Template para criar worker nodes

3. **Fase de Inicialização**:
   - Control plane é configurado manualmente e gera token de join
   - Token é armazenado no SSM Parameter Store
   - Worker nodes automaticamente buscam o token no SSM e se juntam ao cluster

4. **Fase de Operação**:
   - ASG gerencia automaticamente a quantidade de worker nodes
   - Novos nodes se juntam automaticamente ao cluster usando o token no SSM

## Estrutura de Arquivos

```
kubernetes/
├── packer/
│   └── k8s-ami.json           # Configuração do Packer para criar AMI gold image
└── terraform/
    ├── providers.tf           # Configuração dos providers AWS
    ├── variables.tf           # Variáveis configuráveis
    ├── network.tf             # VPC, subnets, IGW, route tables
    ├── security.tf            # Security Groups para control plane e workers
    ├── iam.tf                 # IAM roles e policies para EC2 e SSM
    ├── launch_template.tf     # Launch Template para worker nodes
    ├── autoscaling.tf         # Auto Scaling Group configuration
    ├── worker_user_data.sh.tpl # Script de bootstrap dos workers
    └── outputs.tf             # Outputs da infraestrutura
```

## Guia Passo a Passo com Exemplo Completo

### Pré-requisitos

- AWS CLI configurado com credenciais apropriadas
- Packer instalado (versão >= 1.8)
- Terraform instalado (versão >= 1.2)
- Permissões AWS para criar EC2, VPC, IAM, SSM

### Passo 1: Criar a AMI Gold Image com Packer

```bash
# Navegue para o diretório do Packer
cd kubernetes/packer

# Inicialize o Packer (caso necessário)
packer init .

# Valide a configuração
packer validate k8s-ami.json

# Execute o build da AMI
packer build k8s-ami.json
```

**Exemplo de saída esperada:**
```
==> amazon-ebs.ubuntu: AMI: ami-0123456789abcdef0
==> amazon-ebs.ubuntu: Waiting for AMI to become ready...
==> amazon-ebs.ubuntu: Terminating the source AWS instance...
==> amazon-ebs.ubuntu: Cleaning up any extra volumes...
==> amazon-ebs.ubuntu: No volumes to clean up, skipping
==> amazon-ebs.ubuntu: Deleting temporary security group...
==> amazon-ebs.ubuntu: Deleting temporary keypair...
Build 'amazon-ebs.ubuntu' finished after 12 minutes 34 seconds.

==> Wait completed after 12 minutes 34 seconds

==> Builds finished. The artifacts of successful builds are:
--> amazon-ebs.ubuntu: AMIs were created:
us-east-1: ami-0123456789abcdef0
```

⚠️ **Importante**: Anote o AMI ID (ex: `ami-0123456789abcdef0`) para usar no próximo passo.

### Passo 2: Provisionar Infraestrutura com Terraform

```bash
# Navegue para o diretório do Terraform
cd ../terraform

# Inicialize o Terraform
terraform init

# Valide a configuração
terraform validate

# Visualize o plano de execução
terraform plan -var="ami_id=ami-0123456789abcdef0"

# Aplique a configuração
terraform apply -var="ami_id=ami-0123456789abcdef0"
```

**Exemplo de aplicação bem-sucedida:**
```
Apply complete! Resources: 15 added, 0 changed, 0 destroyed.

Outputs:

asg_name = "k8s-workers-asg"
iam_instance_profile_name = "k8s-ec2-ssm-instance-profile"
public_subnet_ids = [
  "subnet-0abc123def456789a",
  "subnet-0def456abc789123b",
]
security_group_controlplane_id = "sg-0123456789abcdef0"
security_group_nodes_id = "sg-0abcdef123456789a"
vpc_id = "vpc-0123456789abcdef0"
```

### Passo 3: Configurar o Control Plane Manualmente

#### 3.1 Criar instância do Control Plane

```bash
# Use o AWS CLI para criar uma instância EC2 para o control plane
aws ec2 run-instances \
    --image-id ami-0123456789abcdef0 \
    --instance-type t3.medium \
    --subnet-id subnet-0abc123def456789a \
    --security-group-ids sg-0123456789abcdef0 \
    --iam-instance-profile Name=k8s-ec2-ssm-instance-profile \
    --associate-public-ip-address \
    --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=k8s-control-plane}]' \
    --key-name sua-chave-ssh
```

#### 3.2 Conectar via SSH e configurar o cluster

```bash
# Conecte-se à instância do control plane
ssh -i ~/.ssh/sua-chave.pem ubuntu@IP_PUBLICO_CONTROL_PLANE

# Configure o control plane
sudo kubeadm init --pod-network-cidr=10.244.0.0/16 --apiserver-advertise-address=IP_PRIVADO_CONTROL_PLANE

# Configurar kubectl para o usuário ubuntu
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

# Instalar CNI (Flannel)
kubectl apply -f https://raw.githubusercontent.com/flannel-io/flannel/master/Documentation/kube-flannel.yml
```

**Exemplo de saída do kubeadm init:**
```
Your Kubernetes control-plane has initialized successfully!

To start using your cluster, you need to run the following as a regular user:

  mkdir -p $HOME/.kube
  sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
  sudo chown $(id -u):$(id -g) $HOME/.kube/config

You should now deploy a pod network to the cluster.
Run "kubectl apply -f [podnetwork].yaml" with one of the options listed at:
  https://kubernetes.io/docs/concepts/cluster-administration/addons/

Then you can join any number of worker nodes by running the following on each:

kubeadm join 10.0.1.100:6443 --token abc123.def456789abc123 \
    --discovery-token-ca-cert-hash sha256:1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

#### 3.3 Gerar e armazenar comando de join

```bash
# Gerar novo comando de join (caso o token expire)
sudo kubeadm token create --print-join-command

# Exemplo de saída:
# kubeadm join 10.0.1.100:6443 --token xyz789.abc123def456789 --discovery-token-ca-cert-hash sha256:abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890

# Armazenar no SSM Parameter Store
aws ssm put-parameter \
    --name "/k8s/join-command" \
    --value "kubeadm join 10.0.1.100:6443 --token xyz789.abc123def456789 --discovery-token-ca-cert-hash sha256:abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890" \
    --type "String" \
    --overwrite \
    --region us-east-1
```

### Passo 4: Verificar o Cluster

```bash
# No control plane, verificar se os worker nodes se juntaram
kubectl get nodes

# Exemplo de saída esperada:
# NAME                                         STATUS   ROLES           AGE     VERSION
# ip-10-0-1-100.ec2.internal                 Ready    control-plane   10m     v1.28.2
# ip-10-0-1-200.ec2.internal                 Ready    <none>          5m      v1.28.2
# ip-10-0-2-100.ec2.internal                 Ready    <none>          3m      v1.28.2

# Verificar pods do sistema
kubectl get pods -n kube-system

# Verificar se o ASG está funcionando
aws autoscaling describe-auto-scaling-groups \
    --auto-scaling-group-names k8s-workers-asg \
    --region us-east-1 \
    --query 'AutoScalingGroups[0].{DesiredCapacity:DesiredCapacity,RunningInstances:length(Instances[?LifecycleState==`InService`])}'
```

### Passo 5: Testar o Cluster com Aplicação de Exemplo

```bash
# Criar um deployment de teste
kubectl create deployment nginx-test --image=nginx:latest --replicas=3

# Expor o deployment como serviço
kubectl expose deployment nginx-test --port=80 --type=NodePort

# Verificar o serviço
kubectl get services nginx-test

# Exemplo de saída:
# NAME         TYPE       CLUSTER-IP      EXTERNAL-IP   PORT(S)        AGE
# nginx-test   NodePort   10.96.123.456   <none>        80:31234/TCP   1m

# Testar acesso (substitua o IP por um dos worker nodes)
curl http://IP_PUBLICO_WORKER_NODE:31234
```

## Configurações Detalhadas

### Variáveis do Terraform

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `aws_region` | us-east-1 | Região AWS para recursos |
| `vpc_cidr` | 10.0.0.0/16 | CIDR da VPC |
| `public_subnet_cidrs` | ["10.0.1.0/24", "10.0.2.0/24"] | CIDRs das subnets públicas |
| `ami_id` | **obrigatório** | ID da AMI criada pelo Packer |
| `instance_type` | t3.medium | Tipo de instância para workers |
| `asg_desired` | 2 | Capacidade desejada do ASG |
| `asg_min` | 1 | Capacidade mínima do ASG |
| `asg_max` | 4 | Capacidade máxima do ASG |

### Security Groups

**Control Plane (k8s-controlplane-sg)**:
- Porta 6443: API Server (acesso público - ⚠️ restringir em produção)
- Porta 22: SSH (acesso público - ⚠️ restringir em produção)
- Porta 10250: Kubelet API (acesso interno VPC)
- Portas 2379-2380: etcd (acesso interno VPC)

**Worker Nodes (k8s-nodes-sg)**:
- Porta 22: SSH (acesso público - ⚠️ restringir em produção)
- Portas 0-65535: Todo tráfego interno da VPC
- Portas 30000-32767: NodePort services (acesso público)

## Troubleshooting

### Workers não se juntam ao cluster

1. **Verificar logs do user-data:**
   ```bash
   # No worker node
   sudo journalctl -u cloud-final -f
   # ou
   sudo cat /var/log/user-data.log
   ```

2. **Verificar se o parâmetro SSM existe:**
   ```bash
   aws ssm get-parameter --name "/k8s/join-command" --with-decryption --region us-east-1
   ```

3. **Verificar permissões IAM:**
   - Instância tem o instance profile `k8s-ec2-ssm-instance-profile`
   - Role tem política para ler parâmetros SSM

### Token expirado

```bash
# No control plane, gerar novo token
sudo kubeadm token create --print-join-command

# Atualizar no SSM
aws ssm put-parameter --name "/k8s/join-command" --value "NOVO_COMANDO" --type "String" --overwrite
```

### Performance e Escalabilidade

- **Monitoramento**: Use CloudWatch para monitorar CPU/memória dos nodes
- **Scaling**: ASG automaticamente adiciona/remove nodes baseado em métricas
- **Persistência**: Configure EBS CSI driver para volumes persistentes
- **Load Balancer**: Use ALB/NLB para expor serviços externamente

## Recursos Criados na AWS

### Networking
- 1 VPC (10.0.0.0/16)
- 2 Subnets públicas (uma por AZ)
- 1 Internet Gateway
- 1 Route Table
- 2 Associações de Route Table

### Compute
- 1 Launch Template
- 1 Auto Scaling Group
- N instâncias EC2 (baseado na configuração do ASG)

### Security
- 2 Security Groups (control plane e workers)
- 1 IAM Role para EC2
- 1 Instance Profile
- Políticas IAM para SSM

### Estimativa de Custos (us-east-1)

| Recurso | Quantidade | Custo Mensal Aprox. |
|---------|------------|---------------------|
| EC2 t3.medium (control plane) | 1 | $30 |
| EC2 t3.medium (workers) | 2 | $60 |
| EBS gp3 (20GB cada) | 3 | $6 |
| VPC/Networking | - | $0 |
| **Total** | | **~$96/mês** |

⚠️ **Nota**: Custos podem variar baseado na região, uso de dados e outros fatores.