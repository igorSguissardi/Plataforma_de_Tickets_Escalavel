terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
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
    condition     = length(trimspace(var.public_key)) > 20
    error_message = "A variável 'public_key' deve ser definida com uma chave SSH válida. Por exemplo: export TF_VAR_public_key=$(cat ~/.ssh/id_rsa.pub)"
  }
}

# Valores fixos para AZ e AMI (compatível com AWS Academy)
locals {
  # AZs fixas para us-east-1 (funcionam no AWS Academy)
  availability_zones = ["us-east-1a", "us-east-1b", "us-east-1c", "us-east-1d"]
  
  # AMI Ubuntu 22.04 LTS mais recente para us-east-1 (atualizada periodicamente)
  # Esta AMI é pública e geralmente está disponível no AWS Academy
  ubuntu_ami_id = "ami-0c02fb55956c7d316" # Ubuntu 22.04 LTS (x86_64)
}

# Data source para VPC existente (AWS Academy)
data "aws_vpc" "default" {
  default = true
}

# Data source para Internet Gateway existente
data "aws_internet_gateway" "default" {
  filter {
    name   = "attachment.vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

# Data sources para subnets existentes
data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

data "aws_subnet" "default" {
  count = length(data.aws_subnets.default.ids) > 4 ? 4 : length(data.aws_subnets.default.ids)
  id    = data.aws_subnets.default.ids[count.index]
}

# Data source para route table existente
data "aws_route_table" "default" {
  vpc_id = data.aws_vpc.default.id
  filter {
    name   = "association.main"
    values = ["true"]
  }
}



# Security Group para EC2 Backend
resource "aws_security_group" "backend" {
  name        = "${var.project_name}-${var.environment}-backend-sg"
  description = "Security group para EC2 Backend"
  vpc_id      = data.aws_vpc.default.id

  # SSH (avaliar restringir futuramente)
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTP/HTTPS (se backend expõe via ALB apenas na 3000, isto pode ser removido; mantido por compatibilidade)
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

  # Porta da aplicação (exemplo: 3000) - apenas do ALB
  ingress {
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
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

# Security Group para RDS PostgreSQL
resource "aws_security_group" "rds" {
  name        = "${var.project_name}-${var.environment}-rds-sg"
  description = "Security group para RDS PostgreSQL"
  vpc_id      = data.aws_vpc.default.id

  # PostgreSQL apenas do backend
  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.backend.id]
    description     = "PostgreSQL access from backend"
  }

  # Não precisa de regras de egress explícitas para RDS
  # O RDS gerencia isso automaticamente

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-rds-sg"
    Type = "RDS"
  }
}

# Security Group para Application Load Balancer
resource "aws_security_group" "alb" {
  name        = "${var.project_name}-${var.environment}-alb-sg"
  description = "Security group para Application Load Balancer"
  vpc_id      = data.aws_vpc.default.id

  # HTTP
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS
  ingress {
    from_port   = 443
    to_port     = 443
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
    Name = "${var.project_name}-${var.environment}-alb-sg"
  }
}



# Key Pair (usar uma existente ou criar com nome único)
resource "aws_key_pair" "main" {
  key_name   = "${var.project_name}-${var.environment}-key"
  public_key = var.public_key
}



# Subnet Group para RDS
resource "aws_db_subnet_group" "main" {
  name       = "${var.project_name}-${var.environment}-db-subnet-group"
  subnet_ids = slice(data.aws_subnets.default.ids, 0, min(4, length(data.aws_subnets.default.ids)))

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-db-subnet-group"
  }
}

# RDS PostgreSQL (simplificado para AWS Academy)
resource "aws_db_instance" "postgresql" {
  identifier = "${var.project_name}-${var.environment}-postgresql"
  
  # Engine configuration
  engine         = "postgres"
  engine_version = "16.10"
  instance_class = "db.t3.micro"
  
  # Storage configuration
  allocated_storage     = 20
  max_allocated_storage = 100
  storage_type          = "gp3"
  storage_encrypted     = true
  
  # Database configuration
  db_name  = "appdb"
  username = "appuser"
  password = "apppassword123"  # Em produção, use AWS Secrets Manager
  port     = 5432
  
  # Network configuration
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]
  publicly_accessible    = false
  
  # Backup configuration (simplificado)
  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  # Deletion protection and final snapshot
  deletion_protection       = false
  skip_final_snapshot      = true
  
  # Usar o parameter group padrão
  # parameter_group_name = aws_db_parameter_group.postgresql.name

  depends_on = [
    aws_db_subnet_group.main,
    aws_security_group.rds
  ]
  
  tags = {
    Name        = "${var.project_name}-${var.environment}-postgresql"
    Type        = "Database"
    Environment = var.environment
  }
}

# Parameter Group e IAM resources removidos para compatibilidade com AWS Academy

# S3 Bucket para Frontend
resource "aws_s3_bucket" "frontend" {
  bucket = "${var.project_name}-${var.environment}-frontend"

  tags = {
    Name = "${var.project_name}-${var.environment}-frontend"
    Type = "Frontend"
  }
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

# SQS Queues
resource "aws_sqs_queue" "events_queue" {
  name = "${var.project_name}-${var.environment}-events-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  # Dead Letter Queue configuration
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.events_dlq.arn
    maxReceiveCount     = 3
  })

  tags = {
    Name        = "${var.project_name}-${var.environment}-events-queue"
    Type        = "EventsQueue"
    Environment = var.environment
  }
}

resource "aws_sqs_queue" "notifications_queue" {
  name = "${var.project_name}-${var.environment}-notifications-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  # Dead Letter Queue configuration
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.notifications_dlq.arn
    maxReceiveCount     = 3
  })

  tags = {
    Name        = "${var.project_name}-${var.environment}-notifications-queue"
    Type        = "NotificationsQueue"
    Environment = var.environment
  }
}

# Dead Letter Queues
resource "aws_sqs_queue" "events_dlq" {
  name = "${var.project_name}-${var.environment}-events-dlq"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  tags = {
    Name        = "${var.project_name}-${var.environment}-events-dlq"
    Type        = "EventsDLQ"
    Environment = var.environment
  }
}

resource "aws_sqs_queue" "notifications_dlq" {
  name = "${var.project_name}-${var.environment}-notifications-dlq"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  tags = {
    Name        = "${var.project_name}-${var.environment}-notifications-dlq"
    Type        = "NotificationsDLQ"
    Environment = var.environment
  }
}

# Launch Template para Backend Scaling (ajustado: nome fixo e ignore_changes para evitar recriações desnecessárias)
resource "aws_launch_template" "backend" {
  name          = "${var.project_name}-${var.environment}-backend-lt"  # antes name_prefix
  image_id      = local.ubuntu_ami_id
  instance_type = "t3.large"
  key_name      = aws_key_pair.main.key_name

  vpc_security_group_ids = [aws_security_group.backend.id]

  block_device_mappings {
    device_name = "/dev/sda1"
    ebs {
      volume_type = "gp3"
      volume_size = 20
      encrypted   = true
      iops        = 3000
    }
  }

  # Usa arquivo local de bootstrap (usar filebase64 com path.module para ser robusto)
  user_data = filebase64("${path.module}/user_data_backend.sh")

  lifecycle {
    ignore_changes = [user_data]
  }

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name = "${var.project_name}-${var.environment}-backend-instance"
      Type = "Backend"
    }
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-backend-launch-template"
  }
}

# Application Load Balancer
resource "aws_lb" "main" {
  name = "${var.project_name}-${var.environment}-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = slice(data.aws_subnets.default.ids, 0, min(2, length(data.aws_subnets.default.ids)))

  enable_deletion_protection = false

  tags = {
    Name = "${var.project_name}-${var.environment}-alb"
  }
}

# Target Group unificado
resource "aws_lb_target_group" "backend" {
  name = "${var.project_name}-${var.environment}-backend"
  port     = 3000
  protocol = "HTTP"
  vpc_id   = data.aws_vpc.default.id

  health_check {
    enabled             = true
    healthy_threshold   = 2
    unhealthy_threshold = 2
    timeout             = 5
    interval            = 30
    path                = "/health"
    matcher             = "200"
    # Usa mesma porta do tráfego (evita necessidade de porta 8080 separada)
    port                = "traffic-port"
    protocol            = "HTTP"
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-backend-tg"
  }
}

# ALB Listener
resource "aws_lb_listener" "main" {
  load_balancer_arn = aws_lb.main.arn
  port              = "80"
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.backend.arn
  }
}

# Auto Scaling Group para Backend
resource "aws_autoscaling_group" "backend" {
  name = "${var.project_name}-${var.environment}-backend-asg"
  vpc_zone_identifier        = slice(data.aws_subnets.default.ids, 0, min(2, length(data.aws_subnets.default.ids)))
  target_group_arns          = [aws_lb_target_group.backend.arn]
  health_check_type          = "ELB"
  health_check_grace_period  = 300

  min_size         = 2
  max_size         = 6
  desired_capacity = 2  # reduzido de 3 para minimizar custo inicial e instâncias extras

  launch_template {
    id      = aws_launch_template.backend.id
    version = "$Latest"
  }

  instance_refresh {
    strategy = "Rolling"
    preferences {
      min_healthy_percentage = 50
      instance_warmup        = 300
    }
  }

  tag {
    key                 = "Name"
    value               = "${var.project_name}-${var.environment}-backend-instance"
    propagate_at_launch = true
  }

  tag {
    key                 = "Type"
    value               = "Backend"
    propagate_at_launch = true
  }
}

# Auto Scaling Policies
resource "aws_autoscaling_policy" "scale_up" {
  name                   = "${var.project_name}-${var.environment}-scale-up"
  scaling_adjustment     = 1
  adjustment_type        = "ChangeInCapacity"
  cooldown               = 300
  autoscaling_group_name = aws_autoscaling_group.backend.name
}

resource "aws_autoscaling_policy" "scale_down" {
  name                   = "${var.project_name}-${var.environment}-scale-down"
  scaling_adjustment     = -1
  adjustment_type        = "ChangeInCapacity"
  cooldown               = 300
  autoscaling_group_name = aws_autoscaling_group.backend.name
}

# CloudWatch Alarms para Auto Scaling
resource "aws_cloudwatch_metric_alarm" "cpu_high" {
  alarm_name          = "${var.project_name}-${var.environment}-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = "300"
  statistic           = "Average"
  threshold           = "75"
  alarm_description   = "This metric monitors ec2 cpu utilization"
  alarm_actions       = [aws_autoscaling_policy.scale_up.arn]

  dimensions = {
    AutoScalingGroupName = aws_autoscaling_group.backend.name
  }
}

resource "aws_cloudwatch_metric_alarm" "cpu_low" {
  alarm_name          = "${var.project_name}-${var.environment}-cpu-low"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = "300"
  statistic           = "Average"
  threshold           = "25"
  alarm_description   = "This metric monitors ec2 cpu utilization"
  alarm_actions       = [aws_autoscaling_policy.scale_down.arn]

  dimensions = {
    AutoScalingGroupName = aws_autoscaling_group.backend.name
  }
}

# Outputs
output "rds_endpoint" {
  description = "Endpoint do RDS PostgreSQL"
  value       = aws_db_instance.postgresql.endpoint
}

output "rds_port" {
  description = "Porta do RDS PostgreSQL"
  value       = aws_db_instance.postgresql.port
}

output "rds_database_name" {
  description = "Nome do banco de dados RDS"
  value       = aws_db_instance.postgresql.db_name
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
  description = "NAT Gateway não disponível no AWS Academy - usando Internet Gateway"
  value       = "N/A - Using default VPC Internet Gateway"
}

# SQS Outputs
output "events_queue_url" {
  description = "URL da fila SQS de eventos"
  value       = aws_sqs_queue.events_queue.url
}

output "events_queue_arn" {
  description = "ARN da fila SQS de eventos"
  value       = aws_sqs_queue.events_queue.arn
}

output "notifications_queue_url" {
  description = "URL da fila SQS de notificações"
  value       = aws_sqs_queue.notifications_queue.url
}

output "notifications_queue_arn" {
  description = "ARN da fila SQS de notificações"
  value       = aws_sqs_queue.notifications_queue.arn
}

output "events_dlq_url" {
  description = "URL da Dead Letter Queue de eventos"
  value       = aws_sqs_queue.events_dlq.url
}

output "notifications_dlq_url" {
  description = "URL da Dead Letter Queue de notificações"
  value       = aws_sqs_queue.notifications_dlq.url
}

# Load Balancer Outputs
output "load_balancer_dns" {
  description = "DNS name do Application Load Balancer"
  value       = aws_lb.main.dns_name
}

output "load_balancer_zone_id" {
  description = "Zone ID do Application Load Balancer"
  value       = aws_lb.main.zone_id
}

output "load_balancer_arn" {
  description = "ARN do Application Load Balancer"
  value       = aws_lb.main.arn
}

output "target_group_arn" {
  description = "ARN do Target Group do Backend"
  value       = aws_lb_target_group.backend.arn
}

output "auto_scaling_group_name" {
  description = "Nome do Auto Scaling Group"
  value       = aws_autoscaling_group.backend.name
}

output "auto_scaling_group_arn" {
  description = "ARN do Auto Scaling Group"
  value       = aws_autoscaling_group.backend.arn
}