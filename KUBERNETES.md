# 🚀 Kubernetes Automated Deployment

Este projeto fornece um conjunto completo de scripts para automatizar o deployment e gerenciamento de um cluster Kubernetes na AWS com o mínimo de intervenção manual.

## 📋 Scripts Disponíveis

### 🔧 `k8s-deploy.sh` - Deployment Completo
Script principal que automatiza todo o processo de deployment do cluster Kubernetes.

**Uso básico:**
```bash
# Deployment completo (totalmente automatizado)
./k8s-deploy.sh

# Deployment personalizado
./k8s-deploy.sh --region us-west-2 --instance-type t3.large --asg-desired 3
```

**Opções principais:**
- `--skip-packer`: Pula a criação da AMI (usa AMI existente)
- `--skip-terraform`: Pula o provisionamento da infraestrutura
- `--skip-control-plane`: Pula a configuração do control plane
- `--verbose`: Output detalhado

### 🧹 `k8s-cleanup.sh` - Limpeza Completa
Remove todos os recursos criados pelo deployment.

**Uso básico:**
```bash
# Limpeza completa com confirmação
./k8s-cleanup.sh

# Limpeza forçada sem confirmação
./k8s-cleanup.sh --force

# Limpeza mantendo a AMI
./k8s-cleanup.sh --keep-ami
```

### 📊 `k8s-status.sh` - Verificação de Status
Verifica o status de todos os componentes do cluster.

**Uso básico:**
```bash
# Verificação completa
./k8s-status.sh

# Verificação com detalhes
./k8s-status.sh --verbose
```

## 🎯 Fluxo de Uso Simples

### 1. Deployment em Uma Linha
```bash
./k8s-deploy.sh
```

Este comando único executará:
- ✅ Criação da AMI com Packer
- ✅ Provisionamento da infraestrutura com Terraform
- ✅ Configuração automática do control plane
- ✅ Join automático dos worker nodes
- ✅ Instalação do CNI (Flannel)
- ✅ Verificação do cluster

### 2. Verificar Status
```bash
./k8s-status.sh
```

### 3. Acessar o Cluster
```bash
# SSH para o control plane
ssh -i ~/.ssh/k8s-control-plane-key.pem ubuntu@<CONTROL_PLANE_IP>

# Copiar kubeconfig localmente
scp -i ~/.ssh/k8s-control-plane-key.pem ubuntu@<CONTROL_PLANE_IP>:~/.kube/config ~/.kube/config
```

### 4. Limpeza Completa
```bash
./k8s-cleanup.sh
```

## ⚡ Recursos Automatizados

### 🏗️ Infraestrutura (Terraform)
- **VPC** com subnets públicas em múltiplas AZs
- **Security Groups** com regras otimizadas
- **Auto Scaling Group** para worker nodes
- **IAM Roles** e policies necessárias
- **Launch Template** para instâncias

### 🎯 Control Plane Automático
- **Criação automática** da instância control plane
- **Inicialização** do cluster com `kubeadm init`
- **Configuração** do kubectl para o usuário ubuntu
- **Instalação** do CNI (Flannel)
- **Armazenamento** do join command no SSM Parameter Store

### 🔄 Worker Nodes Automáticos
- **Join automático** usando comando do SSM
- **Scaling automático** via Auto Scaling Group
- **Health checks** e auto-recovery

### 🔐 Segurança
- **SSH Keys** criadas automaticamente
- **Security Groups** com least privilege
- **IAM Roles** com permissões mínimas
- **Comunicação segura** entre componentes

## 📈 Opções de Customização

### Deployment Parcial
```bash
# Apenas infraestrutura (sem control plane)
./k8s-deploy.sh --skip-control-plane

# Usar AMI existente
./k8s-deploy.sh --skip-packer

# Apenas Terraform
./k8s-deploy.sh --skip-packer --skip-control-plane
```

### Configurações Personalizadas
```bash
# Região personalizada
./k8s-deploy.sh --region us-west-2

# Tipo de instância diferente
./k8s-deploy.sh --instance-type t3.large

# Mais worker nodes
./k8s-deploy.sh --asg-desired 5
```

## 🔍 Monitoramento e Debug

### Status Completo
```bash
./k8s-status.sh --verbose
```

### Logs de Deployment
```bash
# Verbose mode para debug
./k8s-deploy.sh --verbose
```

### Verificações Manuais
```bash
# Ver recursos AWS
aws ec2 describe-instances --filters "Name=tag:Name,Values=k8s-*"
aws autoscaling describe-auto-scaling-groups --query 'AutoScalingGroups[?starts_with(AutoScalingGroupName, `k8s-`)]'

# Status do cluster (no control plane)
kubectl get nodes
kubectl get pods -A
kubectl cluster-info
```

## 💰 Estimativa de Custos

### Configuração Padrão (us-east-1)
- **Control Plane (t3.medium)**: ~$30/mês
- **2 Workers (t3.medium)**: ~$60/mês
- **EBS (20GB cada)**: ~$6/mês
- **Networking**: Gratuito
- **Total**: ~$96/mês

### Configuração Economia (t3.small)
```bash
./k8s-deploy.sh --instance-type t3.small --asg-desired 1
```
- **Total**: ~$30/mês

## 🚨 Troubleshooting

### Problemas Comuns

1. **Worker nodes não fazem join**
   ```bash
   # Verificar parâmetro SSM
   aws ssm get-parameter --name "/k8s/join-command" --with-decryption

   # Logs dos workers (SSH para worker node)
   sudo journalctl -u cloud-final -f
   ```

2. **Token expirado**
   ```bash
   # SSH para control plane
   sudo kubeadm token create --print-join-command

   # Atualizar SSM
   aws ssm put-parameter --name "/k8s/join-command" --value "NOVO_COMANDO" --overwrite
   ```

3. **Permissões AWS**
   ```bash
   # Verificar credenciais
   aws sts get-caller-identity

   # Verificar permissões
   ./k8s-status.sh
   ```

## 🎉 Exemplos de Uso

### Desenvolvimento Rápido
```bash
# Deploy completo em uma linha
./k8s-deploy.sh

# Deploy de teste
kubectl create deployment nginx --image=nginx
kubectl expose deployment nginx --port=80 --type=NodePort

# Cleanup depois do teste
./k8s-cleanup.sh --force
```

### Produção
```bash
# Deploy com instâncias maiores
./k8s-deploy.sh --instance-type t3.large --asg-desired 3

# Monitoring contínuo
watch ./k8s-status.sh

# Backup antes de mudanças
kubectl get all --all-namespaces -o yaml > cluster-backup.yaml
```

### CI/CD Integration
```bash
# Em pipeline CI/CD
if ./k8s-status.sh | grep -q "fully operational"; then
    echo "Cluster healthy, proceeding with deployment"
    kubectl apply -f manifests/
else
    echo "Cluster issues detected, aborting"
    exit 1
fi
```

## 🔗 Links Úteis

- [Documentação Detalhada](./kubernetes/README.md)
- [Configurações Terraform](./kubernetes/terraform/)
- [AMI Packer](./kubernetes/packer/)
- [AWS Documentation](https://docs.aws.amazon.com/eks/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)

---

**🎯 Objetivo Alcançado**: Deployment e gerenciamento de Kubernetes com o **mínimo de ações manuais** possível!