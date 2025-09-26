#!/bin/bash
# 🚀 Full Kubernetes Deploy Script (Infrastructure + Control Plane)

set -e

AMI_ID=${1:-""}
if [ -z "$AMI_ID" ]; then
  echo "🔍 Finding latest AMI..."
  AMI_ID=$(aws ec2 describe-images \
    --owners self \
    --filters "Name=name,Values=k8s-gold-ami-*" \
    --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
    --output text)

  if [ "$AMI_ID" = "None" ]; then
    echo "❌ No AMI found. Build one first: ./build.sh"
    exit 1
  fi
fi

echo "🚀 Deploying with AMI: $AMI_ID"

# Deploy infrastructure
echo "🏗️ Step 1: Deploying infrastructure..."
cd terraform
terraform init -input=false
terraform apply -auto-approve -var="ami_id=$AMI_ID"

# Get outputs
VPC_ID=$(terraform output -raw vpc_id)
SUBNET_ID=$(terraform output -json public_subnet_ids | jq -r '.[0]')
CONTROL_SG=$(terraform output -raw security_group_controlplane_id)
cd ..

echo "🎛️ Step 2: Creating control plane..."

# Create SSH key if doesn't exist
KEY_NAME="k8s-key"
if ! aws ec2 describe-key-pairs --key-names "$KEY_NAME" &>/dev/null; then
  echo "🔑 Creating SSH key..."
  aws ec2 create-key-pair --key-name "$KEY_NAME" --query 'KeyMaterial' --output text > ~/.ssh/$KEY_NAME.pem
  chmod 600 ~/.ssh/$KEY_NAME.pem
fi

# Create control plane instance
echo "💻 Creating control plane instance..."
CONTROL_ID=$(aws ec2 run-instances \
  --image-id "$AMI_ID" \
  --instance-type t3.medium \
  --subnet-id "$SUBNET_ID" \
  --security-group-ids "$CONTROL_SG" \
  --associate-public-ip-address \
  --key-name "$KEY_NAME" \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=k8s-control-plane},{Key=Role,Value=control-plane}]' \
  --query 'Instances[0].InstanceId' --output text)

echo "⏳ Waiting for control plane to be ready..."
aws ec2 wait instance-running --instance-ids "$CONTROL_ID"

# Get control plane IP
CONTROL_IP=$(aws ec2 describe-instances --instance-ids "$CONTROL_ID" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)
CONTROL_PRIVATE_IP=$(aws ec2 describe-instances --instance-ids "$CONTROL_ID" \
  --query 'Reservations[0].Instances[0].PrivateIpAddress' --output text)

echo "🌐 Control plane: $CONTROL_IP (private: $CONTROL_PRIVATE_IP)"

# Wait for SSH
echo "🔌 Waiting for SSH access..."
for i in {1..30}; do
  if ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/$KEY_NAME.pem ubuntu@$CONTROL_IP echo "Ready" &>/dev/null; then
    break
  fi
  sleep 10
  if [ $i -eq 30 ]; then
    echo "❌ SSH timeout"
    exit 1
  fi
done

echo "🚀 Step 3: Initializing Kubernetes cluster..."

# Initialize cluster remotely
ssh -o StrictHostKeyChecking=no -i ~/.ssh/$KEY_NAME.pem ubuntu@$CONTROL_IP << EOF
set -e

# Initialize cluster
echo "🎛️ Running kubeadm init..."
sudo kubeadm init --pod-network-cidr=10.244.0.0/16 --apiserver-advertise-address=$CONTROL_PRIVATE_IP

# Setup kubectl
mkdir -p \$HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf \$HOME/.kube/config
sudo chown \$(id -u):\$(id -g) \$HOME/.kube/config

# Install CNI
echo "🌐 Installing Flannel CNI..."
kubectl apply -f https://github.com/flannel-io/flannel/releases/latest/download/kube-flannel.yml

# Generate join command (SSM disabled - using local script instead)
echo "💾 Generating join command..."
JOIN_CMD=\$(sudo kubeadm token create --print-join-command)
echo "🔗 Join command: \$JOIN_CMD"
# Note: SSM storage disabled due to IAM restrictions in voclabs environment
# Workers will use local auto-rejoin script instead

echo "✅ Control plane initialized!"
EOF

echo "⏳ Waiting for workers to join (60 seconds)..."
sleep 60

echo "🏁 Checking cluster status..."
ssh -o StrictHostKeyChecking=no -i ~/.ssh/$KEY_NAME.pem ubuntu@$CONTROL_IP 'kubectl get nodes'

echo "✅ Full Kubernetes deployment completed!"
echo "📋 SSH to control plane: ssh -i ~/.ssh/$KEY_NAME.pem ubuntu@$CONTROL_IP"
echo "🧪 Run './test.sh' to verify everything"