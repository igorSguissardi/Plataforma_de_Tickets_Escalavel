#!/bin/bash
# ✅ Verify Complete Kubernetes Platform

set -e

echo "✅ Verifying Kubernetes Platform..."

# Get cluster info
CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

WORKER_IPS=($(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
  --query 'Reservations[*].Instances[*].PublicIpAddress' \
  --output text))

echo "🎛️ Control Plane: $CONTROL_IP"
echo "🖥️ Workers: ${WORKER_IPS[*]}"

# Check cluster status
echo "📍 Cluster Status:"
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF'
echo "Nodes:"
kubectl get nodes

echo -e "\nNamespaces:"
kubectl get namespaces

echo -e "\nPods in backend namespace:"
kubectl get pods -n backend 2>/dev/null || echo "No backend namespace yet"

echo -e "\nServices:"
kubectl get services -A

echo -e "\nCluster Info:"
kubectl cluster-info
EOF

# Test application if deployed
if [ ${#WORKER_IPS[@]} -gt 0 ]; then
  echo "🧪 Testing application (if deployed):"
  FIRST_WORKER=${WORKER_IPS[0]}
  curl -s --connect-timeout 5 http://$FIRST_WORKER:30080 >/dev/null && echo "✅ Application accessible at http://$FIRST_WORKER:30080" || echo "ℹ️ No application at NodePort 30080 yet"
fi

echo "✅ Verification completed!"