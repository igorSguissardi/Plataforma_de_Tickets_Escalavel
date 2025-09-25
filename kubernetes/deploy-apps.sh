#!/bin/bash
# 📦 Deploy Applications to Kubernetes

set -e

echo "📦 Deploying applications to Kubernetes cluster..."

# Check if cluster is accessible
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

echo "🎛️ Using control plane: $CONTROL_IP"

# Deploy via SSH to control plane
ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP << 'EOF'
set -e

echo "📍 Step 1: Creating namespaces..."
kubectl apply -f - << 'YAML'
apiVersion: v1
kind: Namespace
metadata:
  name: backend
  labels:
    name: backend
    environment: dev
---
apiVersion: v1
kind: Namespace
metadata:
  name: monitoring
  labels:
    name: monitoring
    environment: dev
YAML

echo "📍 Step 2: Deploying configurations..."
kubectl apply -f - << 'YAML'
apiVersion: v1
kind: ConfigMap
metadata:
  name: database-config
  namespace: backend
data:
  DB_HOST: "your-rds-endpoint.amazonaws.com"
  DB_PORT: "5432"
  AUTH_DB_NAME: "auth_db"
  EVENTS_DB_NAME: "events_db"
  TICKETS_DB_NAME: "tickets_db"
  BOOKING_DB_NAME: "booking_db"
  PAYMENT_DB_NAME: "payment_db"
  DB_USER: "postgres"
  AUTH_SERVICE_URL: "http://auth-service:8084"
  EVENTS_SERVICE_URL: "http://events-service:8000"
  TICKETS_SERVICE_URL: "http://tickets-service:8001"
  BOOKING_SERVICE_URL: "http://booking-service:8002"
  PAYMENT_SERVICE_URL: "http://payment-service:3001"
  NODE_ENV: "production"
  GO_ENV: "production"
---
apiVersion: v1
kind: Secret
metadata:
  name: database-secrets
  namespace: backend
type: Opaque
data:
  DB_PASSWORD: Y2hhbmdlLW1l  # "change-me" in base64
YAML

echo "📍 Step 3: Deploying sample application..."
kubectl apply -f - << 'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-demo
  namespace: backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: nginx-demo
  template:
    metadata:
      labels:
        app: nginx-demo
    spec:
      containers:
      - name: nginx
        image: nginx:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 200m
            memory: 256Mi
---
apiVersion: v1
kind: Service
metadata:
  name: nginx-demo
  namespace: backend
spec:
  selector:
    app: nginx-demo
  ports:
  - port: 80
    targetPort: 80
  type: ClusterIP
YAML

echo "📍 Step 4: Deploying NodePort service for testing..."
kubectl apply -f - << 'YAML'
apiVersion: v1
kind: Service
metadata:
  name: nginx-demo-nodeport
  namespace: backend
spec:
  selector:
    app: nginx-demo
  ports:
  - port: 80
    targetPort: 80
    nodePort: 30080
  type: NodePort
YAML

echo "⏳ Waiting for pods to be ready..."
kubectl wait --for=condition=ready pod -l app=nginx-demo -n backend --timeout=120s

echo "📋 Deployment status:"
kubectl get pods -n backend
kubectl get services -n backend

echo "🌐 Access URLs:"
echo "NodePort: http://<worker-node-ip>:30080"
kubectl get nodes -o wide | awk 'NR>1 {print "  http://" $7 ":30080"}'

echo "✅ Applications deployed successfully!"
EOF

echo "✅ Application deployment completed!"
echo "🧪 Test with: curl http://<worker-ip>:30080"