# Database Module - Multi-tenant PostgreSQL for Microservices

variable "project_name" {
  description = "Nome do projeto"
  type        = string
}


variable "vpc_id" {
  description = "ID da VPC"
  type        = string
}

variable "database_subnet_ids" {
  description = "IDs das subnets de database"
  type        = list(string)
}

variable "security_group_rds_id" {
  description = "ID do Security Group do RDS"
  type        = string
}

variable "db_instance_class" {
  description = "Classe da instância RDS"
  type        = string
  default     = "db.t3.micro"
}

variable "db_allocated_storage" {
  description = "Storage alocado inicial (GB)"
  type        = number
  default     = 20
}

variable "db_max_allocated_storage" {
  description = "Storage máximo para auto-scaling (GB)"
  type        = number
  default     = 100
}

variable "db_master_username" {
  description = "Username master do RDS"
  type        = string
  default     = "postgres"
}

variable "db_master_password" {
  description = "Password master do RDS"
  type        = string
  sensitive   = true
  default     = "postgres123"
}

variable "backup_retention_period" {
  description = "Período de retenção de backup (dias)"
  type        = number
  default     = 7
}

variable "enable_multi_az" {
  description = "Habilitar Multi-AZ para alta disponibilidade"
  type        = bool
  default     = false
}

variable "enable_deletion_protection" {
  description = "Habilitar proteção contra deleção"
  type        = bool
  default     = false
}

# Random password para maior segurança
resource "random_password" "db_password" {
  count  = var.db_master_password == "postgres123" ? 1 : 0
  length = 32
  special = true
}

locals {
  db_password = var.db_master_password == "postgres123" ? random_password.db_password[0].result : var.db_master_password
}

# DB Subnet Group
resource "aws_db_subnet_group" "main" {
  name       = "${var.project_name}-db-subnet-group"
  subnet_ids = var.database_subnet_ids

  tags = {
    Name        = "${var.project_name}-db-subnet-group"
  }
}

# Parameter Group customizado para PostgreSQL
resource "aws_db_parameter_group" "postgresql" {
  family = "postgres15"
  name   = "${var.project_name}-postgres-params"

  parameter {
    name  = "shared_preload_libraries"
    value = "pg_stat_statements"
  }

  parameter {
    name  = "log_statement"
    value = "all"
  }

  parameter {
    name  = "log_duration"
    value = "1"
  }

  parameter {
    name  = "log_min_duration_statement"
    value = "1000" # Log queries > 1 segundo
  }

  tags = {
    Name        = "${var.project_name}-postgres-params"
  }
}

# RDS Instance Principal (Multi-tenant)
resource "aws_db_instance" "main" {
  identifier = "${var.project_name}-postgres-main"

  # Engine configuration
  engine         = "postgres"
  engine_version = "15.7"
  instance_class = var.db_instance_class

  # Storage configuration
  allocated_storage     = var.db_allocated_storage
  max_allocated_storage = var.db_max_allocated_storage
  storage_type          = "gp3"
  storage_encrypted     = true

  # Database configuration
  db_name  = "postgres"
  username = var.db_master_username
  password = local.db_password
  port     = 5432

  # Network configuration
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [var.security_group_rds_id]
  publicly_accessible    = false

  # Multi-AZ configuration
  multi_az = var.enable_multi_az

  # Backup configuration
  backup_retention_period = var.backup_retention_period
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"

  # Monitoring configuration (simplified - no enhanced monitoring)
  enabled_cloudwatch_logs_exports = ["postgresql", "upgrade"]
  monitoring_interval             = 0

  # Performance Insights disabled to avoid IAM requirements
  performance_insights_enabled = false

  # Parameter group
  parameter_group_name = aws_db_parameter_group.postgresql.name

  # Deletion protection
  deletion_protection = var.enable_deletion_protection
  skip_final_snapshot = !var.enable_deletion_protection
  final_snapshot_identifier = var.enable_deletion_protection ? "${var.project_name}-final-snapshot-${formatdate("YYYY-MM-DD-hhmm", timestamp())}" : null

  # Automatic minor version upgrade
  auto_minor_version_upgrade = true

  depends_on = [
    aws_db_subnet_group.main,
    aws_db_parameter_group.postgresql
  ]

  tags = {
    Name        = "${var.project_name}-postgres-main"
    Type        = "Multi-tenant Database"
  }
}

# RDS Monitoring removed to avoid IAM role requirements
# Basic CloudWatch metrics still available

# Secrets Manager para credenciais do banco
resource "aws_secretsmanager_secret" "db_credentials" {
  name        = "${var.project_name}-db-credentials"
  description = "Database credentials for ${var.project_name}"

  tags = {
    Name        = "${var.project_name}-db-credentials"
  }
}

resource "aws_secretsmanager_secret_version" "db_credentials" {
  secret_id = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    username = var.db_master_username
    password = local.db_password
    endpoint = aws_db_instance.main.endpoint
    port     = aws_db_instance.main.port

    # Database names for each microservice
    databases = {
      auth     = "auth_db"
      events   = "events_db"
      tickets  = "tickets_db"
      booking  = "booking_db"
      payment  = "payment_db"
    }

    # Connection strings for each service
    connection_strings = {
      auth     = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/auth_db"
      events   = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/events_db"
      tickets  = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/tickets_db"
      booking  = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/booking_db"
      payment  = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/payment_db"
    }
  })
}

# CloudWatch Alarms para monitoramento
resource "aws_cloudwatch_metric_alarm" "database_cpu" {
  alarm_name          = "${var.project_name}-rds-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/RDS"
  period              = "300"
  statistic           = "Average"
  threshold           = "75"
  alarm_description   = "This metric monitors RDS CPU utilization"

  dimensions = {
    DBInstanceIdentifier = aws_db_instance.main.id
  }

  tags = {
    Name        = "${var.project_name}-rds-cpu-alarm"
  }
}

resource "aws_cloudwatch_metric_alarm" "database_connections" {
  alarm_name          = "${var.project_name}-rds-connections-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "DatabaseConnections"
  namespace           = "AWS/RDS"
  period              = "300"
  statistic           = "Average"
  threshold           = "50"
  alarm_description   = "This metric monitors RDS connection count"

  dimensions = {
    DBInstanceIdentifier = aws_db_instance.main.id
  }

  tags = {
    Name        = "${var.project_name}-rds-connections-alarm"
  }
}

# Outputs
output "rds_instance_identifier" {
  description = "Identificador da instância RDS"
  value       = aws_db_instance.main.id
}

output "rds_endpoint" {
  description = "Endpoint do RDS"
  value       = aws_db_instance.main.endpoint
}

output "rds_port" {
  description = "Porta do RDS"
  value       = aws_db_instance.main.port
}

output "rds_database_name" {
  description = "Nome do database principal"
  value       = aws_db_instance.main.db_name
}

output "rds_username" {
  description = "Username master do RDS"
  value       = aws_db_instance.main.username
  sensitive   = true
}

output "rds_password" {
  description = "Password master do RDS"
  value       = local.db_password
  sensitive   = true
}

output "secrets_manager_secret_arn" {
  description = "ARN do secret no Secrets Manager"
  value       = aws_secretsmanager_secret.db_credentials.arn
}

output "secrets_manager_secret_name" {
  description = "Nome do secret no Secrets Manager"
  value       = aws_secretsmanager_secret.db_credentials.name
}

output "database_connection_strings" {
  description = "Connection strings para cada microsserviço"
  value = {
    auth     = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/auth_db"
    events   = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/events_db"
    tickets  = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/tickets_db"
    booking  = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/booking_db"
    payment  = "postgresql://${var.db_master_username}:${local.db_password}@${aws_db_instance.main.endpoint}:${aws_db_instance.main.port}/payment_db"
  }
  sensitive = true
}

# RDS monitoring role output removed (role was simplified out)