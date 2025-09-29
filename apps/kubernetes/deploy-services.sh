#!/bin/bash
# Deploy Events Service

set -e

echo "Deploying Events service from Docker Hub"

# Get control plane IP
CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" = "None" ] || [ -z "$CONTROL_IP" ]; then
  echo "ERROR: No control plane found. Run './deploy.sh' first"
  exit 1
fi

echo "Control plane: $CONTROL_IP"

# Create AWS Secret from .env
echo "Creating AWS credentials..."
./create-aws-secret.sh

# Copy manifests and deploy
echo "Copying manifests to control plane..."
scp -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem manifests/all-services.yaml ubuntu@$CONTROL_IP:~/
scp -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem manifests/ingress.yaml ubuntu@$CONTROL_IP:~/

echo "Applying Events service..."
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF'
# Ensure namespace exists before applying services
kubectl create namespace backend --dry-run=client -o yaml | kubectl apply -f -

# Apply services
kubectl apply -f all-services.yaml

# Apply ingress
kubectl apply -f ingress.yaml

echo ""
echo "Waiting for pods to start..."
sleep 30

echo "Pod status:"
kubectl get pods -n backend

echo ""
echo "Services:"
kubectl get services -n backend
EOF

# Show access URLs
WORKER_IPS=($(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
  --query 'Reservations[].Instances[].PublicIpAddress' \
  --output text 2>/dev/null))

echo ""
echo "Events service deploy completed!"
echo "Access your service:"
for ip in "${WORKER_IPS[@]}"; do
  echo "  Events API: http://$ip:30000"
  echo "  Routes available:"
  echo "    GET  http://$ip:30000/events - List events"
  echo "    POST http://$ip:30000/event - Create event"
  echo "    POST http://$ip:30000/upload - Upload files"
  break
done

echo ""
echo "Run './status.sh' for detailed status"