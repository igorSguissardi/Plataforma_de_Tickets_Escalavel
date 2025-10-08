#!/bin/bash
# Deploy All Services (Events, Tickets, Booking, Payment, Queue)

set -e

echo "Deploying all services from Docker Hub"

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
scp -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem manifests/cache/redis.yaml ubuntu@$CONTROL_IP:~/
scp -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem manifests/configs/services-config.yaml ubuntu@$CONTROL_IP:~/

echo "Applying all services..."
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF'
# Ensure namespace exists before applying services
kubectl create namespace backend --dry-run=client -o yaml | kubectl apply -f -

# Apply service configurations first
echo "Applying service configurations..."
kubectl apply -f services-config.yaml

# Apply Redis cache first
echo "Deploying Redis cache..."
kubectl apply -f redis.yaml

# Wait for Redis to be ready
echo "Waiting for Redis to be ready..."
kubectl wait --for=condition=Ready pod -l app=redis-cache -n backend --timeout=300s

# Apply all services
echo "Deploying all application services..."
kubectl apply -f all-services.yaml

# Apply ingress
echo "Applying ingress configuration..."
kubectl apply -f ingress.yaml

echo ""
echo "Waiting for pods to start..."
sleep 60

echo "Pod status:"
kubectl get pods -n backend

echo ""
echo "Services:"
kubectl get services -n backend

echo ""
echo "Ingress:"
kubectl get ingress -n backend
EOF

# Show access URLs
WORKER_IPS=($(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
  --query 'Reservations[].Instances[].PublicIpAddress' \
  --output text 2>/dev/null))

echo ""
echo "All services deploy completed!"
echo "Access your services:"
for ip in "${WORKER_IPS[@]}"; do
  echo "  Events Service:  http://$ip:30000"
  echo "  Tickets Service: http://$ip:30001"
  echo "  Booking Service: http://$ip:30002"
  echo "  Payment Service: http://$ip:30003"
  echo "  Queue Service:   http://$ip:30004"
  echo ""
  echo "  Available routes:"
  echo "    Events:  GET/POST http://$ip:30000/events"
  echo "    Tickets: GET/POST http://$ip:30001/tickets"
  echo "    Booking: GET/POST http://$ip:30002/bookings"
  echo "    Payment: GET/POST http://$ip:30003/payments"
  echo "    Queue:   GET/POST http://$ip:30004/queue"
  break
done

echo ""
echo "Run './status.sh' for detailed status"