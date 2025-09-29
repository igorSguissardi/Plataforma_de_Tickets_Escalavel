#!/bin/bash
# 🧹 Minimal Cleanup Script

set -e

echo "🧹 Cleaning up Kubernetes resources..."

# Cleanup Terraform resources
if [ -f "terraform/terraform.tfstate" ]; then
  echo "🔥 Destroying Terraform infrastructure..."
  cd terraform
  terraform destroy -auto-approve
  cd ..
else
  echo "ℹ️  No Terraform state found"
fi

# Optional: Cleanup old AMIs (keep latest 3)
read -p "🗑️  Delete old AMIs? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  echo "🗑️  Finding old AMIs..."
  aws ec2 describe-images \
    --owners self \
    --filters "Name=name,Values=k8s-gold-ami-*" \
    --query 'Images | sort_by(@, &CreationDate) | [0:-3].[ImageId,Name]' \
    --output table

  aws ec2 describe-images \
    --owners self \
    --filters "Name=name,Values=k8s-gold-ami-*" \
    --query 'Images | sort_by(@, &CreationDate) | [0:-3].ImageId' \
    --output text | xargs -r -n1 aws ec2 deregister-image --image-id
fi

echo "✅ Cleanup completed!"