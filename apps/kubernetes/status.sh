#!/bin/bash
# 📊 Complete Status Script

set -e

echo "Kubernetes Infrastructure Status"

# Show worker instances
echo "Worker Instances:"
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running,pending" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,InstanceType,PublicIpAddress]' \
  --output table

# Show control plane
echo "Control Plane:"
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running,pending" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,InstanceType,PublicIpAddress]' \
  --output table 2>/dev/null || echo "No control plane found"

# Show Auto Scaling Group
echo "Auto Scaling Group:"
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
  echo "Kubernetes Cluster:"
  ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF' 2>/dev/null || echo "Cluster not accessible"
echo "Nodes:"
kubectl get nodes
echo
echo "System Pods:"
kubectl get pods -n kube-system | head -10
EOF
fi

# Show VPC info
echo "Infrastructure Info:"
if [ -f "terraform/terraform.tfstate" ]; then
  cd terraform
  terraform output 2>/dev/null || echo "No outputs available"
  cd ..
fi

echo "Status check completed!"

# Health checks and recommendations
if [ "$CONTROL_IP" != "None" ] && [ -n "$CONTROL_IP" ] && [ -f ~/.ssh/k8s-key.pem ]; then
  echo "Health Checks:"
  ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF' 2>/dev/null || echo "Cluster not accessible for health checks"

# Node health
NODE_COUNT=$(kubectl get nodes --no-headers | wc -l)
READY_WORKERS=$(kubectl get nodes --no-headers | grep -v "control-plane" | grep "Ready" | wc -l)
NOT_READY=$(kubectl get nodes --no-headers | grep "NotReady" | wc -l)

echo "Cluster Health:"
echo "  • Total nodes: $NODE_COUNT"
echo "  • Ready workers: $READY_WORKERS"
echo "  • NotReady nodes: $NOT_READY"

# Pod health
BACKEND_PODS=$(kubectl get pods -n backend --no-headers 2>/dev/null | wc -l || echo "0")
RUNNING_PODS=$(kubectl get pods -n backend --no-headers 2>/dev/null | grep "Running" | wc -l || echo "0")
PENDING_PODS=$(kubectl get pods -n backend --no-headers 2>/dev/null | grep "Pending" | wc -l || echo "0")

echo "Application Health:"
echo "  • Total backend pods: $BACKEND_PODS"
echo "  • Running pods: $RUNNING_PODS"
echo "  • Pending pods: $PENDING_PODS"

# Resource usage
if kubectl top nodes >/dev/null 2>&1; then
  echo "Resource Usage:"
  kubectl top nodes
else
  echo "Resource metrics not available"
fi

# Recommendations
if [ "$READY_WORKERS" -lt 2 ]; then
  echo ""
  echo "Recommendations:"
  echo "  • Scale up workers: aws autoscaling set-desired-capacity --auto-scaling-group-name k8s-workers-asg --desired-capacity 2"
fi

if [ "$PENDING_PODS" -gt 0 ]; then
  echo "  • Check pod scheduling: kubectl describe pod <pod-name> -n backend"
fi

if [ "$BACKEND_PODS" -eq 0 ]; then
  echo "  • Deploy applications: ./deploy-real-apps.sh"
fi
EOF

  # Worker IP information
  echo ""
  echo "Access Information:"
  WORKER_IPS=($(aws ec2 describe-instances \
    --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
    --query 'Reservations[].Instances[].PublicIpAddress' \
    --output text 2>/dev/null))

  if [ ${#WORKER_IPS[@]} -gt 0 ]; then
    echo "Test your services:"
    for ip in "${WORKER_IPS[@]}"; do
      echo "  • Events: curl http://$ip:30000/health"
      echo "  • Auth: curl http://$ip:30084/health"
      echo "  • Payment: curl http://$ip:30001/health"
    done
  else
    echo "No worker IPs found for external access"
  fi
fi