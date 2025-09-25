# Minimal Terraform Configuration - Only new resources
# This avoids conflicts with existing resources

terraform {
  required_version = ">= 1.2"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"

  default_tags {
    tags = {
      Project   = "ticketing-platform"
      ManagedBy = "Terraform"
    }
  }
}

# Hardcoded data to avoid permission issues in voclabs
locals {
  availability_zones = ["us-east-1a", "us-east-1b", "us-east-1c"]
  ami_id = "ami-0c02fb55956c7d316"
  project_name = "ticketing-platform"
}

# Only create a VPC and basic Kubernetes instances that don't conflict
resource "aws_vpc" "minimal" {
  cidr_block           = "10.1.0.0/16"  # Different CIDR to avoid conflict
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${local.project_name}-minimal-vpc"
  }
}

resource "aws_internet_gateway" "minimal" {
  vpc_id = aws_vpc.minimal.id

  tags = {
    Name = "${local.project_name}-minimal-igw"
  }
}

resource "aws_subnet" "minimal_public" {
  count = 2

  vpc_id     = aws_vpc.minimal.id
  cidr_block = "10.1.${count.index + 1}.0/24"
  availability_zone = local.availability_zones[count.index]

  map_public_ip_on_launch = true

  tags = {
    Name = "${local.project_name}-minimal-public-${count.index + 1}"
  }
}

resource "aws_route_table" "minimal_public" {
  vpc_id = aws_vpc.minimal.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.minimal.id
  }

  tags = {
    Name = "${local.project_name}-minimal-public-rt"
  }
}

resource "aws_route_table_association" "minimal_public" {
  count = length(aws_subnet.minimal_public)

  subnet_id      = aws_subnet.minimal_public[count.index].id
  route_table_id = aws_route_table.minimal_public.id
}

# Security group for Kubernetes control plane
resource "aws_security_group" "minimal_k8s" {
  name_prefix = "${local.project_name}-minimal-k8s-"
  vpc_id      = aws_vpc.minimal.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 6443
    to_port     = 6443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${local.project_name}-minimal-k8s-sg"
  }
}

# Kubernetes Control Plane Instance
resource "aws_instance" "minimal_k8s_control_plane" {
  ami           = local.ami_id
  instance_type = "t3.medium"
  subnet_id     = aws_subnet.minimal_public[0].id

  vpc_security_group_ids = [aws_security_group.minimal_k8s.id]

  associate_public_ip_address = true

  root_block_device {
    volume_type = "gp3"
    volume_size = 30
    encrypted   = true
  }

  user_data = base64encode(<<-EOF
#!/bin/bash
# Basic setup for Kubernetes control plane
apt-get update
apt-get install -y curl wget

# Set hostname
hostnamectl set-hostname k8s-control-plane-minimal
echo "127.0.0.1 k8s-control-plane-minimal" >> /etc/hosts

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
systemctl enable docker
systemctl start docker

# Install Kubernetes components
curl -s https://packages.cloud.google.com/apt/doc/apt-key.gpg | apt-key add -
echo "deb https://apt.kubernetes.io/ kubernetes-xenial main" > /etc/apt/sources.list.d/kubernetes.list
apt-get update
apt-get install -y kubelet kubeadm kubectl
systemctl enable kubelet

echo "Kubernetes control plane minimal setup completed!"
EOF
  )

  tags = {
    Name = "${local.project_name}-minimal-k8s-control-plane"
    Role = "control-plane"
  }
}

# Simple RDS database (minimal setup)
resource "aws_db_subnet_group" "minimal_new" {
  name       = "${local.project_name}-minimal-new-db-subnet-group"
  subnet_ids = aws_subnet.minimal_public[*].id

  tags = {
    Name = "${local.project_name}-minimal-new-db-subnet-group"
  }
}

resource "aws_security_group" "minimal_rds" {
  name_prefix = "${local.project_name}-minimal-rds-"
  vpc_id      = aws_vpc.minimal.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.minimal_k8s.id]
  }

  tags = {
    Name = "${local.project_name}-minimal-rds-sg"
  }
}

resource "aws_db_instance" "minimal_new" {
  identifier     = "${local.project_name}-minimal-new-postgres"
  engine         = "postgres"
  engine_version = "15.7"
  instance_class = "db.t3.micro"

  allocated_storage = 20
  storage_type      = "gp3"
  storage_encrypted = true

  db_name  = "postgres"
  username = "postgres"
  password = "temp-password-123" # In production, use Secrets Manager

  db_subnet_group_name   = aws_db_subnet_group.minimal_new.name
  vpc_security_group_ids = [aws_security_group.minimal_rds.id]

  skip_final_snapshot = true

  tags = {
    Name = "${local.project_name}-minimal-new-postgres"
  }
}

# Outputs
output "vpc_id" {
  value = aws_vpc.minimal.id
}

output "control_plane_public_ip" {
  value = aws_instance.minimal_k8s_control_plane.public_ip
}

output "rds_endpoint" {
  value = aws_db_instance.minimal_new.endpoint
}