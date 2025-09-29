
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  required_version = ">= 1.2.0"
}

provider "aws" {
  region = var.aws_region
}

# Variables

variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "ami_id" {
  type        = string
  description = "AMI id created by Packer (gold image)."
}

variable "instance_type" {
  type    = string
  default = "t3.medium"
}

variable "asg_desired" {
  type    = number
  default = 2
}

variable "asg_min" {
  type    = number
  default = 1
}

variable "asg_max" {
  type    = number
  default = 4
}

variable "kube_join_ssm_parameter" {
  type        = string
  default     = "/k8s/join-command"
  description = "SSM parameter name that will contain the kubeadm join command."
}

# Data Sources

data "aws_availability_zones" "available" {
  state = "available"
}

data "template_file" "worker_user_data" {
  template = <<-EOF
#!/bin/bash
set -eux

# Log to user-data.log
exec > >(tee /var/log/user-data.log|logger -t user-data -s 2>/dev/console) 2>&1

echo "Starting Kubernetes worker node setup..."

# Function to create auto-rejoin script
create_auto_rejoin_script() {
  echo "Creating auto-rejoin script..."

  cat > /opt/k8s-rejoin.sh << 'REJOIN_SCRIPT'
#!/bin/bash
set -euo pipefail

echo "Kubernetes Worker Auto-Rejoin Script"

# Try to get join command from control plane
get_join_command() {
  # Find control plane IP
  CONTROL_IP=$(aws ec2 describe-instances \
    --region $(curl -s http://169.254.169.254/latest/meta-data/placement/region) \
    --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
    --query 'Reservations[0].Instances[0].PublicIpAddress' \
    --output text 2>/dev/null || echo "")

  if [[ -n "$CONTROL_IP" && "$CONTROL_IP" != "None" ]]; then
    # Try to get join command
    ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 -i /home/ubuntu/.ssh/id_rsa ubuntu@$CONTROL_IP \
      "sudo kubeadm token create --print-join-command" 2>/dev/null || echo ""
  fi
}

# Check if kubelet config exists
if [ ! -f /var/lib/kubelet/config.yaml ]; then
  echo "Kubelet config missing, attempting to rejoin cluster..."

  # Stop kubelet
  systemctl stop kubelet || true

  # Clean up kubernetes files
  rm -rf /var/lib/kubelet/pki
  rm -f /etc/kubernetes/kubelet.conf
  rm -f /etc/kubernetes/pki/ca.crt
  rm -rf /etc/kubernetes/pki

  # Create kubernetes directory
  mkdir -p /etc/kubernetes

  # Try to get fresh join command
  JOIN_CMD=$(get_join_command)

  if [[ -n "$JOIN_CMD" ]]; then
    echo "Executing join command: $JOIN_CMD"
    $JOIN_CMD
    echo "Successfully rejoined cluster"
  else
    echo "Could not get join command from control plane"
  fi
else
  echo "Kubelet config exists, no action needed"
fi
REJOIN_SCRIPT

  chmod +x /opt/k8s-rejoin.sh

  # Create systemd service
  cat > /etc/systemd/system/k8s-rejoin.service << 'SERVICE'
[Unit]
Description=Kubernetes Worker Auto-Rejoin
After=network-online.target containerd.service
Wants=network-online.target
Before=kubelet.service

[Service]
Type=oneshot
ExecStart=/opt/k8s-rejoin.sh
RemainAfterExit=true
User=root

[Install]
WantedBy=multi-user.target
SERVICE

  systemctl enable k8s-rejoin.service
  systemctl daemon-reload
}

# Initial setup
echo "Setting up worker node..."

# Ensure kubelet is enabled
systemctl enable kubelet

# Wait for network
sleep 10

# Create auto-rejoin script for future use
create_auto_rejoin_script

# Try immediate join
echo "Attempting initial cluster join..."

# Wait a bit for control plane to be ready
sleep 30

# Run the rejoin script
/opt/k8s-rejoin.sh || {
  echo "Initial join failed, will retry automatically on reboot"
  echo "Worker node will use auto-rejoin script for future attempts"
}

echo "Worker node setup completed"
EOF

  vars = {
    # Remove SSM dependency
  }
}

# VPC and Networking

resource "aws_vpc" "this" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "k8s-vpc"
  }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.this.id

  tags = {
    Name = "k8s-igw"
  }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.this.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }

  tags = {
    Name = "k8s-public-rt"
  }
}

resource "aws_subnet" "public" {
  count                   = length(var.public_subnet_cidrs)
  vpc_id                  = aws_vpc.this.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  map_public_ip_on_launch = true
  availability_zone       = data.aws_availability_zones.available.names[count.index]

  tags = {
    Name = "k8s-public-${count.index}"
  }
}

resource "aws_route_table_association" "public" {
  count          = length(aws_subnet.public)
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# Security Groups

resource "aws_security_group" "k8s_controlplane" {
  name        = "k8s-controlplane-sg"
  description = "Allow k8s controlplane traffic"
  vpc_id      = aws_vpc.this.id

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Kube API"
    from_port   = 6443
    to_port     = 6443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "etcd server client API"
    from_port   = 2379
    to_port     = 2380
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "Kubelet API"
    from_port   = 10250
    to_port     = 10250
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "kube-scheduler"
    from_port   = 10259
    to_port     = 10259
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "kube-controller-manager"
    from_port   = 10257
    to_port     = 10257
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  # Allow all traffic from VPC (includes workers)
  ingress {
    description = "All traffic from VPC"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = [var.vpc_cidr]
  }

  # ICMP for connectivity checks
  ingress {
    description = "ICMP"
    from_port   = -1
    to_port     = -1
    protocol    = "icmp"
    cidr_blocks = [var.vpc_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "k8s-controlplane-sg"
  }
}

resource "aws_security_group" "k8s_nodes" {
  name        = "k8s-nodes-sg"
  description = "Allow worker node traffic"
  vpc_id      = aws_vpc.this.id

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Kubelet API"
    from_port   = 10250
    to_port     = 10250
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "kube-proxy"
    from_port   = 10256
    to_port     = 10256
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "Flannel VXLAN"
    from_port   = 8472
    to_port     = 8472
    protocol    = "udp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "Pod to Pod communication"
    from_port   = 0
    to_port     = 65535
    protocol    = "tcp"
    cidr_blocks = ["10.244.0.0/16"] # Pod CIDR
  }

  # Allow all traffic from VPC (includes control plane)
  ingress {
    description = "All traffic from VPC"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    description = "NodePort Services"
    from_port   = 30000
    to_port     = 32767
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Worker to worker communication (for CNI and services)
  ingress {
    description = "All traffic from same security group"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    self        = true
  }

  # UDP traffic for CNI
  ingress {
    description = "UDP traffic from VPC (CNI)"
    from_port   = 0
    to_port     = 65535
    protocol    = "udp"
    cidr_blocks = [var.vpc_cidr]
  }

  # ICMP for connectivity checks
  ingress {
    description = "ICMP"
    from_port   = -1
    to_port     = -1
    protocol    = "icmp"
    cidr_blocks = [var.vpc_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "k8s-nodes-sg"
  }
}

# Launch Template and Auto Scaling

resource "aws_launch_template" "k8s_worker_lt" {
  name_prefix   = "k8s-worker-lt-"
  image_id      = var.ami_id
  instance_type = var.instance_type
  key_name      = "k8s-key"

  vpc_security_group_ids = [aws_security_group.k8s_nodes.id]

  user_data = base64encode(data.template_file.worker_user_data.rendered)

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name = "k8s-worker"
      Type = "kubernetes-worker"
    }
  }

  tags = {
    Name = "k8s-worker-launch-template"
  }
}

resource "aws_autoscaling_group" "k8s_workers_asg" {
  name             = "k8s-workers-asg"
  min_size         = var.asg_min
  max_size         = var.asg_max
  desired_capacity = var.asg_desired

  vpc_zone_identifier = aws_subnet.public[*].id

  launch_template {
    id      = aws_launch_template.k8s_worker_lt.id
    version = "$Latest"
  }

  health_check_type         = "EC2"
  health_check_grace_period = 300
  force_delete              = true

  tag {
    key                 = "Name"
    value               = "k8s-worker-asg"
    propagate_at_launch = false
  }

  tag {
    key                 = "kubernetes.io/cluster/k8s-cluster"
    value               = "owned"
    propagate_at_launch = true
  }

  instance_refresh {
    strategy = "Rolling"
    preferences {
      min_healthy_percentage = 50
    }
  }
}

# Outputs

output "vpc_id" {
  description = "ID da VPC criada"
  value       = aws_vpc.this.id
}

output "public_subnet_ids" {
  description = "IDs das subnets públicas"
  value       = aws_subnet.public[*].id
}

output "asg_name" {
  description = "Nome do Auto Scaling Group"
  value       = aws_autoscaling_group.k8s_workers_asg.name
}

output "security_group_controlplane_id" {
  description = "ID do Security Group do Control Plane"
  value       = aws_security_group.k8s_controlplane.id
}

output "security_group_nodes_id" {
  description = "ID do Security Group dos Worker Nodes"
  value       = aws_security_group.k8s_nodes.id
}

output "worker_launch_template_id" {
  description = "ID do Launch Template dos Workers"
  value       = aws_launch_template.k8s_worker_lt.id
}