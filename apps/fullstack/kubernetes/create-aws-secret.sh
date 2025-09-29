#!/bin/bash

# Script para criar Secret AWS a partir do .env (sem expor no Git)

set -e

if [ ! -f ".env" ]; then
  echo "❌ Arquivo .env não encontrado no diretório atual"
  exit 1
fi

echo "🔐 Criando Secret AWS a partir do .env..."

# Source do .env
source .env

# Get control plane IP
CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" = "None" ] || [ -z "$CONTROL_IP" ]; then
  echo "❌ Control plane não encontrado"
  exit 1
fi

echo "🎛️ Control plane: $CONTROL_IP"

# Criar namespace se não existir e depois o secret
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << EOF
kubectl create namespace backend --dry-run=client -o yaml | kubectl apply -f -
kubectl delete secret aws-credentials -n backend --ignore-not-found
kubectl create secret generic aws-credentials -n backend \
  --from-literal=AWS_ACCESS_KEY_ID='$AWS_ACCESS_KEY_ID' \
  --from-literal=AWS_SECRET_ACCESS_KEY='$AWS_SECRET_ACCESS_KEY' \
  --from-literal=AWS_SESSION_TOKEN='$AWS_SESSION_TOKEN' \
  --from-literal=AWS_DEFAULT_REGION='us-east-1'
EOF

echo "✅ Secret criado com sucesso!"