terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Variáveis
variable "aws_region" {
  description = "Região AWS"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Nome do ambiente (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "project_name" {
  description = "Nome do projeto"
  type        = string
  default     = "meu-projeto"
}

variable "allow_public_bucket" {
  description = "Se true, cria configurações públicas para o bucket S3 (policy, website). Use com cuidado."
  type        = bool
  default     = false
}

variable "public_key" {
  description = "Conteúdo da chave pública SSH para criar o key pair (use TF_VAR_public_key=$(cat ~/.ssh/id_rsa.pub) )"
  type        = string
  default     = ""

  validation {
    condition     = length(trimspace(var.public_key)) > 0
    error_message = "A variável 'public_key' deve ser definida. Por exemplo: export TF_VAR_public_key=$(cat ~/.ssh/id_rsa.pub)"
  }
}

# Data sources para AZ e AMI
data "aws_availability_zones" "available" {
  state = "available"
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }
}

# VPC
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${var.project_name}-${var.environment}-vpc"
  }
}

# Internet Gateway
resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name = "${var.project_name}-${var.environment}-igw"
  }
}

# NAT Gateway para acesso de saída das subnets privadas
resource "aws_eip" "nat" {
  domain = "vpc"
  
  tags = {
    Name = "${var.project_name}-${var.environment}-nat-eip"
  }
}

resource "aws_nat_gateway" "main" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[0].id

  tags = {
    Name = "${var.project_name}-${var.environment}-nat-gateway"
  }

  depends_on = [aws_internet_gateway.main]
}

# Subnets Públicas
resource "aws_subnet" "public" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.${count.index + 1}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]

  map_public_ip_on_launch = true

  tags = {
    Name = "${var.project_name}-${var.environment}-public-subnet-${count.index + 1}"
  }
}

# Subnets Privadas para Database
resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.${count.index + 10}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]

  tags = {
    Name = "${var.project_name}-${var.environment}-private-subnet-${count.index + 1}"
  }
}

# Route Table Pública
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-public-rt"
  }
}

# Route Table Privada
resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.main.id
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-private-rt"
  }
}

# Associação Route Table - Subnets Públicas
resource "aws_route_table_association" "public" {
  count          = length(aws_subnet.public)
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# Associação Route Table - Subnets Privadas
resource "aws_route_table_association" "private" {
  count          = length(aws_subnet.private)
  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}

# Security Group para EC2 Backend
resource "aws_security_group" "backend" {
  name        = "${var.project_name}-${var.environment}-backend-sg"
  description = "Security group para EC2 Backend"
  vpc_id      = aws_vpc.main.id

  # SSH
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTP/HTTPS
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Porta da aplicação (exemplo: 3000)
  ingress {
    from_port   = 3000
    to_port     = 3000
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
    Name = "${var.project_name}-${var.environment}-backend-sg"
  }
}

# Security Group para EC2 Database (privada)
resource "aws_security_group" "database" {
  name        = "${var.project_name}-${var.environment}-database-sg"
  description = "Security group para EC2 Database (privada)"
  vpc_id      = aws_vpc.main.id

  # SSH apenas do backend
  ingress {
    from_port       = 22
    to_port         = 22
    protocol        = "tcp"
    security_groups = [aws_security_group.backend.id]
  }

  # PostgreSQL apenas do backend
  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.backend.id]
  }

  # MySQL apenas do backend (caso necessário)
  ingress {
    from_port       = 3306
    to_port         = 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.backend.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-database-sg"
  }
}

# Key Pair
resource "aws_key_pair" "main" {
  key_name   = "${var.project_name}-${var.environment}-key"
  public_key = var.public_key
}

# EC2 para Backend
resource "aws_instance" "backend" {
  ami             = data.aws_ami.ubuntu.id
  instance_type   = "t3.large"
  key_name        = aws_key_pair.main.key_name
  subnet_id       = aws_subnet.public[0].id
  security_groups = [aws_security_group.backend.id]
  
  # Storage otimizado para aplicação
  root_block_device {
    volume_type = "gp3"
    volume_size = 20
    encrypted   = true
  }

  user_data = base64encode(<<-EOF
              #!/bin/bash
              apt-get update
              apt-get install -y curl wget git
              
              # Instalar Docker
              curl -fsSL https://get.docker.com -o get-docker.sh
              sh get-docker.sh
              usermod -aG docker ubuntu
              
              # Instalar Node.js
              curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
              apt-get install -y nodejs
              
              # Instalar AWS CLI
              apt-get install -y awscli
              
              # Instalar PostgreSQL client para conectar ao DB
              apt-get install -y postgresql-client
              EOF
  )

  tags = {
    Name = "${var.project_name}-${var.environment}-backend"
    Type = "Backend"
  }
}

# EC2 para Database (privada)
resource "aws_instance" "database" {
  ami             = data.aws_ami.ubuntu.id
  instance_type   = "t3.medium"
  key_name        = aws_key_pair.main.key_name
  subnet_id       = aws_subnet.private[0].id
  security_groups = [aws_security_group.database.id]
  
  # Storage otimizado para banco de dados
  root_block_device {
    volume_type = "gp3"
    volume_size = 50
    encrypted   = true
    iops        = 3000
  }

  user_data = base64encode(<<-EOF
              #!/bin/bash
              apt-get update
              apt-get install -y curl wget
              
              # Otimizações para banco de dados
              echo 'vm.swappiness=1' >> /etc/sysctl.conf
              echo 'vm.dirty_ratio=15' >> /etc/sysctl.conf
              echo 'vm.dirty_background_ratio=5' >> /etc/sysctl.conf
              sysctl -p
              
              # Instalar PostgreSQL
              apt-get install -y postgresql postgresql-contrib
              
              # Configurar PostgreSQL para aceitar conexões
              sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
              
              # Configurar pg_hba.conf para aceitar conexões MD5
              echo "host all all 10.0.0.0/16 md5" >> /etc/postgresql/14/main/pg_hba.conf
              
              # Configurar postgresql.conf para escutar em todas as interfaces
              sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/" /etc/postgresql/14/main/postgresql.conf
              
              # Reiniciar PostgreSQL
              systemctl restart postgresql
              systemctl enable postgresql
              
              # Instalar ferramentas de monitoramento
              apt-get install -y htop iotop
              EOF
  )

  tags = {
    Name = "${var.project_name}-${var.environment}-database"
    Type = "Database"
  }
}

# S3 Bucket para Frontend
resource "aws_s3_bucket" "frontend" {
  bucket = "${var.project_name}-${var.environment}-frontend-${random_id.bucket_suffix.hex}"

  tags = {
    Name = "${var.project_name}-${var.environment}-frontend"
    Type = "Frontend"
  }
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}

# Configuração de versionamento do S3
resource "aws_s3_bucket_versioning" "frontend" {
  bucket = aws_s3_bucket.frontend.id
  versioning_configuration {
    status = "Enabled"
  }
}

# Configuração de website estático do S3
resource "aws_s3_bucket_website_configuration" "frontend" {
  count  = var.allow_public_bucket ? 1 : 0
  bucket = aws_s3_bucket.frontend.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "error.html"
  }
}

# Política pública para o bucket
resource "aws_s3_bucket_policy" "frontend" {
  count  = var.allow_public_bucket ? 1 : 0
  bucket = aws_s3_bucket.frontend.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "PublicReadGetObject"
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.frontend.arn}/*"
      }
    ]
  })
}

# Block Public Access (desabilitar para website público)
resource "aws_s3_bucket_public_access_block" "frontend" {
  count  = var.allow_public_bucket ? 1 : 0
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

# Outputs
output "backend_public_ip" {
  description = "IP público da instância Backend"
  value       = aws_instance.backend.public_ip
}

output "backend_public_dns" {
  description = "DNS público da instância Backend"
  value       = aws_instance.backend.public_dns
}

output "database_private_ip" {
  description = "IP privado da instância Database"
  value       = aws_instance.database.private_ip
}

output "database_private_dns" {
  description = "DNS privado da instância Database"
  value       = aws_instance.database.private_dns
}

output "s3_bucket_name" {
  description = "Nome do bucket S3 para frontend"
  value       = aws_s3_bucket.frontend.bucket
}

output "s3_website_url" {
  description = "URL do website S3"
  value       = aws_s3_bucket.frontend.bucket_regional_domain_name
}

output "nat_gateway_ip" {
  description = "IP público do NAT Gateway"
  value       = aws_eip.nat.public_ip
}