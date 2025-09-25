#!/bin/bash
# 🔗 Connect to Kubernetes Control Plane

set -e

CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" = "None" ] || [ -z "$CONTROL_IP" ]; then
  echo "❌ No control plane found. Run './deploy.sh' first"
  exit 1
fi

if [ ! -f ~/.ssh/k8s-key.pem ]; then
  echo "❌ SSH key not found. Run './deploy.sh' first"
  exit 1
fi

echo "🔗 Connecting to control plane: $CONTROL_IP"
echo "💡 Once connected, try: kubectl get nodes"

ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP