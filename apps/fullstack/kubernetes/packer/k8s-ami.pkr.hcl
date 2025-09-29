packer {
  required_plugins {
    amazon = {
      version = ">= 1.2.8"
      source  = "github.com/hashicorp/amazon"
    }
  }
}

variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "ami_name" {
  type    = string
  default = "k8s-gold-ami-{{timestamp}}"
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}

variable "source_ami" {
  type    = string
  default = ""
}

# Get the latest Ubuntu 22.04 LTS AMI
data "amazon-ami" "ubuntu" {
  filters = {
    name                = "ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"
    root-device-type    = "ebs"
    virtualization-type = "hvm"
  }
  most_recent = true
  owners      = ["099720109477"] # Canonical
  region      = var.aws_region
}

locals {
  source_ami = var.source_ami != "" ? var.source_ami : data.amazon-ami.ubuntu.id
}

source "amazon-ebs" "k8s" {
  ami_name                    = var.ami_name
  instance_type              = var.instance_type
  region                     = var.aws_region
  source_ami                 = local.source_ami
  ssh_username               = "ubuntu"
  associate_public_ip_address = true

  # Specify VPC and subnet to avoid selection issues
  vpc_id    = "vpc-0bd0d9327c0a3de4e"
  subnet_id = "subnet-0a6e0dfac6238fcb4"

  # Add security group for SSH access
  temporary_security_group_source_cidrs = ["0.0.0.0/0"]

  tags = {
    Name        = "Kubernetes Gold AMI"
    Environment = "production"
    OS_Version  = "Ubuntu 22.04 LTS"
    K8s_Version = "1.28.2"
    Created     = "{{timestamp}}"
  }
}

build {
  name = "k8s-ami"
  sources = ["source.amazon-ebs.k8s"]

  # Update system and install base packages
  provisioner "shell" {
    inline = [
      "set -eux",
      "export DEBIAN_FRONTEND=noninteractive",
      
      # Wait for cloud-init to complete
      "echo 'Waiting for cloud-init to complete...'",
      "while [ ! -f /var/lib/cloud/instance/boot-finished ]; do sleep 2; done",
      
      # Wait for apt to be available
      "echo 'Waiting for apt lock to be released...'",
      "while sudo fuser /var/lib/dpkg/lock-frontend >/dev/null 2>&1; do sleep 2; done",
      "while sudo fuser /var/lib/apt/lists/lock >/dev/null 2>&1; do sleep 2; done",
      
      "sudo apt-get update -y",
      "sudo apt-get upgrade -y",
      "sudo apt-get install -y ca-certificates curl gnupg lsb-release apt-transport-https software-properties-common",

      # Install Docker/containerd
      "curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg",
      "echo \"deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu jammy stable\" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null",
      "sudo apt-get update -y",
      "sudo apt-get install -y containerd.io",

      # Configure containerd
      "sudo mkdir -p /etc/containerd",
      "containerd config default | sudo tee /etc/containerd/config.toml",
      "sudo sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml",
      "sudo systemctl restart containerd",
      "sudo systemctl enable containerd",

      # Install Kubernetes
      "curl -fsSL https://pkgs.k8s.io/core:/stable:/v1.28/deb/Release.key | sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg",
      "echo 'deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.28/deb/ /' | sudo tee /etc/apt/sources.list.d/kubernetes.list",
      "sudo apt-get update -y",
      "sudo apt-get install -y kubelet=1.28.2-1.1 kubeadm=1.28.2-1.1 kubectl=1.28.2-1.1",
      "sudo apt-mark hold kubelet kubeadm kubectl",

      # Configure system
      "echo 'net.bridge.bridge-nf-call-iptables = 1' | sudo tee -a /etc/sysctl.conf",
      "echo 'net.bridge.bridge-nf-call-ip6tables = 1' | sudo tee -a /etc/sysctl.conf",
      "echo 'net.ipv4.ip_forward = 1' | sudo tee -a /etc/sysctl.conf",
      "sudo modprobe br_netfilter",
      "echo 'br_netfilter' | sudo tee -a /etc/modules-load.d/k8s.conf",
      "echo 'overlay' | sudo tee -a /etc/modules-load.d/k8s.conf",
      "sudo modprobe overlay",

      # Disable swap
      "sudo swapoff -a",
      "sudo sed -i '/ swap / s/^/#/' /etc/fstab",

      # Install additional tools
      "sudo apt-get install -y awscli jq htop tree git",

      # Clean up
      "sudo apt-get autoremove -y",
      "sudo apt-get autoclean",
      "sudo rm -rf /var/lib/apt/lists/*",

      # Create initialization script
      "sudo mkdir -p /opt/k8s-scripts"
    ]
  }

  # Create Kubernetes initialization scripts
  provisioner "file" {
    content = <<-EOF
#!/bin/bash
set -euo pipefail

# Kubernetes Cluster Initialization Script
# This script initializes the Kubernetes control plane

CLUSTER_NAME="$${1:-ticketing-platform}"
POD_SUBNET="$${2:-10.244.0.0/16}"
SERVICE_SUBNET="$${3:-10.96.0.0/12}"

echo "🚀 Initializing Kubernetes cluster: $CLUSTER_NAME"

# Get instance metadata
INSTANCE_IP=$(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)
INSTANCE_ID=$(curl -s http://169.254.169.254/latest/meta-data/instance-id)

# Initialize cluster
sudo kubeadm init \
  --node-name="$INSTANCE_ID" \
  --apiserver-advertise-address="$INSTANCE_IP" \
  --pod-network-cidr="$POD_SUBNET" \
  --service-cidr="$SERVICE_SUBNET" \
  --cluster-name="$CLUSTER_NAME" \
  --ignore-preflight-errors=NumCPU

# Setup kubectl for ubuntu user
mkdir -p /home/ubuntu/.kube
sudo cp -i /etc/kubernetes/admin.conf /home/ubuntu/.kube/config
sudo chown ubuntu:ubuntu /home/ubuntu/.kube/config

# Setup kubectl for root (for scripts)
mkdir -p /root/.kube
sudo cp -i /etc/kubernetes/admin.conf /root/.kube/config

# Install Flannel CNI
kubectl apply -f https://github.com/flannel-io/flannel/releases/latest/download/kube-flannel.yml

# Allow scheduling on control plane (for single node testing)
kubectl taint nodes --all node-role.kubernetes.io/control-plane-

# Wait for node to be ready
echo "⏳ Waiting for node to be ready..."
kubectl wait --for=condition=Ready nodes --all --timeout=300s

# Save join command for worker nodes
sudo kubeadm token create --print-join-command > /tmp/k8s-join-command.sh
chmod +x /tmp/k8s-join-command.sh

# Store join command in SSM Parameter Store
if command -v aws >/dev/null 2>&1; then
    aws ssm put-parameter \
        --name "/k8s/$CLUSTER_NAME/join-command" \
        --value "$(cat /tmp/k8s-join-command.sh)" \
        --type "String" \
        --overwrite \
        --region $(curl -s http://169.254.169.254/latest/meta-data/placement/region) || true
fi

echo "✅ Kubernetes control plane initialized successfully!"
echo "📝 Join command saved to: /tmp/k8s-join-command.sh"
echo "🔧 Node status:"
kubectl get nodes -o wide
EOF
    destination = "/tmp/init-control-plane.sh"
  }

  provisioner "file" {
    content = <<-EOF
#!/bin/bash
set -euo pipefail

# Kubernetes Worker Node Join Script
CLUSTER_NAME="$${1:-ticketing-platform}"

echo "🔗 Joining Kubernetes cluster: $CLUSTER_NAME"

# Get join command from SSM Parameter Store
REGION=$(curl -s http://169.254.169.254/latest/meta-data/placement/region)
JOIN_COMMAND=$(aws ssm get-parameter \
    --name "/k8s/$CLUSTER_NAME/join-command" \
    --query 'Parameter.Value' \
    --output text \
    --region $REGION)

if [ -z "$JOIN_COMMAND" ]; then
    echo "❌ Could not retrieve join command from SSM"
    exit 1
fi

# Execute join command
echo "🚀 Executing: $JOIN_COMMAND"
sudo $JOIN_COMMAND

echo "✅ Successfully joined Kubernetes cluster!"
EOF
    destination = "/tmp/join-worker.sh"
  }

  # Install and configure scripts
  provisioner "shell" {
    inline = [
      "sudo mv /tmp/init-control-plane.sh /opt/k8s-scripts/",
      "sudo mv /tmp/join-worker.sh /opt/k8s-scripts/",
      "sudo chmod +x /opt/k8s-scripts/*.sh",

      # Create systemd service for auto-initialization
      "sudo tee /etc/systemd/system/k8s-auto-init.service > /dev/null <<EOF",
      "[Unit]",
      "Description=Kubernetes Auto Initialization",
      "After=network-online.target",
      "Wants=network-online.target",
      "",
      "[Service]",
      "Type=oneshot",
      "ExecStart=/opt/k8s-scripts/auto-detect-and-init.sh",
      "RemainAfterExit=true",
      "User=root",
      "",
      "[Install]",
      "WantedBy=multi-user.target",
      "EOF",

      # Create auto-detection script
      "sudo tee /opt/k8s-scripts/auto-detect-and-init.sh > /dev/null <<'EOF'",
      "#!/bin/bash",
      "set -euo pipefail",
      "",
      "# Auto-detect if this should be control plane or worker",
      "INSTANCE_ID=$(curl -s http://169.254.169.254/latest/meta-data/instance-id)",
      "TAGS=$(aws ec2 describe-tags --region $(curl -s http://169.254.169.254/latest/meta-data/placement/region) --filters \"Name=resource-id,Values=$INSTANCE_ID\" --query 'Tags[?Key==`K8sRole`].Value' --output text)",
      "",
      "if [[ \"$TAGS\" == *\"control-plane\"* ]]; then",
      "    echo '🎛️ Detected control plane role, initializing cluster...'",
      "    /opt/k8s-scripts/init-control-plane.sh",
      "elif [[ \"$TAGS\" == *\"worker\"* ]]; then",
      "    echo '👷 Detected worker role, joining cluster...'",
      "    sleep 60  # Wait for control plane to be ready",
      "    /opt/k8s-scripts/join-worker.sh",
      "else",
      "    echo '🤔 No K8sRole tag found, assuming worker node'",
      "    sleep 60",
      "    /opt/k8s-scripts/join-worker.sh",
      "fi",
      "EOF",

      "sudo chmod +x /opt/k8s-scripts/auto-detect-and-init.sh",

      # Enable the service (but don't start it - will start on boot)
      "sudo systemctl enable k8s-auto-init.service",

      "echo '🎉 AMI preparation completed successfully!'"
    ]
  }
}