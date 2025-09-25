#!/bin/bash
# 🧪 Complete Kubernetes Test Script

set -e

echo "🧪 Testing Kubernetes Infrastructure..."

# Test 1: Check worker nodes
echo "📍 Worker nodes:"
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress]' \
  --output table

# Test 2: Check control plane
echo "📍 Control plane:"
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress]' \
  --output table 2>/dev/null || echo "No control plane found"

# Test 3: Check latest AMI
echo "📍 Latest K8s AMI:"
aws ec2 describe-images \
  --owners self \
  --filters "Name=name,Values=k8s-gold-ami-*" \
  --query 'Images | sort_by(@, &CreationDate) | [-1].[ImageId,Name,CreationDate]' \
  --output table

# Test 4: Check SSM parameter
echo "📍 Join command in SSM:"
if aws ssm get-parameter --name "/k8s/join-command" &>/dev/null; then
  echo "✅ Found - workers can join cluster"
else
  echo "❌ Not found - no active control plane"
fi

# Test 5: Test SSH access to control plane (if exists)
CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" != "None" ] && [ -n "$CONTROL_IP" ] && [ -f ~/.ssh/k8s-key.pem ]; then
  echo "📍 Cluster status (via SSH):"
  ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP 'kubectl get nodes' 2>/dev/null || echo "SSH/kubectl not available"
fi

# Test 6: Terraform resources
if [ -f "terraform/terraform.tfstate" ]; then
  echo "📍 Terraform resources:"
  cd terraform && terraform show -json | jq -r '.values.root_module.resources[].type' | sort | uniq -c
  cd ..
else
  echo "📍 No Terraform state found"
fi

echo "✅ Tests completed!"