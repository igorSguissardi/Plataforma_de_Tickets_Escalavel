#!/bin/bash

set -euo pipefail


CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" = "None" ] || [ -z "$CONTROL_IP" ]; then
  echo "No control plane found"
  exit 1
fi

echo "Control plane: $CONTROL_IP"

echo "Removing all NotReady nodes..."
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "
  NOT_READY_NODES=\$(kubectl get nodes | grep NotReady | awk '{print \$1}' | tr '\n' ' ')
  if [ ! -z \"\$NOT_READY_NODES\" ]; then
    echo 'Removing nodes: '\$NOT_READY_NODES
    kubectl delete node \$NOT_READY_NODES
  else
    echo 'No NotReady nodes found'
  fi
"

echo ""
echo "Final cluster status:"
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "kubectl get nodes"

echo ""
echo "Running fix-workers to ensure healthy state..."
./fix-workers.sh

echo ""
echo "Cluster reset completed!"