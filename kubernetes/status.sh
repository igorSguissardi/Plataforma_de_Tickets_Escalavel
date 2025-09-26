#!/bin/bash
# 📊 Complete Status Script

set -e

echo "📊 Kubernetes Infrastructure Status"
echo "=================================="

# Show worker instances
echo "🖥️  Worker Instances:"
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running,pending" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,InstanceType,PublicIpAddress]' \
  --output table

# Show control plane
echo "🎛️  Control Plane:"
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running,pending" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,InstanceType,PublicIpAddress]' \
  --output table 2>/dev/null || echo "No control plane found"

# Show Auto Scaling Group
echo "🔄 Auto Scaling Group:"
aws autoscaling describe-auto-scaling-groups \
  --auto-scaling-group-names k8s-workers-asg \
  --query 'AutoScalingGroups[0].[MinSize,DesiredCapacity,MaxSize]' \
  --output table 2>/dev/null || echo "Not found"

# Show cluster status if control plane exists
CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" != "None" ] && [ -n "$CONTROL_IP" ] && [ -f ~/.ssh/k8s-key.pem ]; then
  echo "☸️  Kubernetes Cluster:"
  ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF' 2>/dev/null || echo "Cluster not accessible"
echo "Nodes:"
kubectl get nodes
echo
echo "System Pods:"
kubectl get pods -n kube-system | head -10
EOF
fi

# Show VPC info
echo "🌐 Infrastructure Info:"
if [ -f "terraform/terraform.tfstate" ]; then
  cd terraform
  terraform output 2>/dev/null || echo "No outputs available"
  cd ..
fi

echo "✅ Status check completed!"

# Auto-fix worker issues if detected
if command -v kubectl >/dev/null 2>&1; then
  NOT_READY_COUNT=$(kubectl get nodes 2>/dev/null | grep "NotReady" | wc -l || echo "0")
  READY_WORKERS=$(kubectl get nodes 2>/dev/null | grep -v "control-plane" | grep "Ready" | wc -l || echo "0")

  if [ "$NOT_READY_COUNT" -gt 0 ] || [ "$READY_WORKERS" -lt 2 ]; then
    echo ""
    echo "⚠️  Detected worker issues: $READY_WORKERS Ready workers, $NOT_READY_COUNT NotReady nodes"
    echo "🔧 Auto-fixing worker issues..."
    echo ""
    if [ -f "./fix-workers.sh" ]; then
      ./fix-workers.sh || echo "⚠️ Fix-workers script completed with warnings"
    else
      echo "💡 Run './fix-workers.sh' to automatically fix worker issues"
    fi
  fi
fi