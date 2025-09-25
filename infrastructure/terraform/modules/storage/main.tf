# Storage Module - S3 and SQS for Application Services

variable "project_name" {
  description = "Nome do projeto"
  type        = string
}


variable "allow_public_bucket" {
  description = "Se true, permite acesso público ao bucket S3"
  type        = bool
  default     = false
}

variable "enable_versioning" {
  description = "Habilitar versionamento no S3"
  type        = bool
  default     = true
}

# Random ID para tornar bucket names únicos
resource "random_id" "bucket_suffix" {
  byte_length = 4
}

# S3 Bucket para Frontend/Assets
resource "aws_s3_bucket" "frontend" {
  bucket = "${var.project_name}-frontend-${random_id.bucket_suffix.hex}"

  tags = {
    Name        = "${var.project_name}-frontend"
    Type        = "Frontend"
  }
}

# Configuração de versionamento do S3
resource "aws_s3_bucket_versioning" "frontend" {
  bucket = aws_s3_bucket.frontend.id
  versioning_configuration {
    status = var.enable_versioning ? "Enabled" : "Suspended"
  }
}

# Server-side encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Block public access (padrão seguro)
resource "aws_s3_bucket_public_access_block" "frontend" {
  count  = var.allow_public_bucket ? 0 : 1
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Configuração de website estático (opcional)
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

# Política pública para website (opcional)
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
        Condition = {
          StringEquals = {
          }
        }
      }
    ]
  })

  depends_on = [aws_s3_bucket_public_access_block.frontend]
}

# S3 Bucket para aplicação (uploads, etc.)
resource "aws_s3_bucket" "application" {
  bucket = "${var.project_name}-application-${random_id.bucket_suffix.hex}"

  tags = {
    Name        = "${var.project_name}-application"
    Type        = "Application"
  }
}

# Configuração de versionamento para bucket de aplicação
resource "aws_s3_bucket_versioning" "application" {
  bucket = aws_s3_bucket.application.id
  versioning_configuration {
    status = var.enable_versioning ? "Enabled" : "Suspended"
  }
}

# Server-side encryption para bucket de aplicação
resource "aws_s3_bucket_server_side_encryption_configuration" "application" {
  bucket = aws_s3_bucket.application.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Lifecycle configuration para otimizar custos
resource "aws_s3_bucket_lifecycle_configuration" "application" {
  bucket = aws_s3_bucket.application.id

  rule {
    id     = "transition_to_ia"
    status = "Enabled"

    filter {
      prefix = ""
    }

    transition {
      days          = 30
      storage_class = "STANDARD_IA"
    }

    transition {
      days          = 90
      storage_class = "GLACIER"
    }

    expiration {
      days = 365
    }

    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }
}

# SQS Queue para Events
resource "aws_sqs_queue" "events" {
  name = "${var.project_name}-events-queue"

  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.events_dlq.arn
    maxReceiveCount     = 3
  })

  tags = {
    Name        = "${var.project_name}-events-queue"
    Type        = "EventsQueue"
  }
}

# Dead Letter Queue para Events
resource "aws_sqs_queue" "events_dlq" {
  name = "${var.project_name}-events-dlq"

  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  tags = {
    Name        = "${var.project_name}-events-dlq"
    Type        = "EventsDLQ"
  }
}

# SQS Queue para Notifications
resource "aws_sqs_queue" "notifications" {
  name = "${var.project_name}-notifications-queue"

  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.notifications_dlq.arn
    maxReceiveCount     = 3
  })

  tags = {
    Name        = "${var.project_name}-notifications-queue"
    Type        = "NotificationsQueue"
  }
}

# Dead Letter Queue para Notifications
resource "aws_sqs_queue" "notifications_dlq" {
  name = "${var.project_name}-notifications-dlq"

  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  tags = {
    Name        = "${var.project_name}-notifications-dlq"
    Type        = "NotificationsDLQ"
  }
}

# SQS Queue para Payment Processing
resource "aws_sqs_queue" "payments" {
  name = "${var.project_name}-payments-queue"

  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 60 # Maior timeout para processamento de pagamento

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.payments_dlq.arn
    maxReceiveCount     = 5 # Mais tentativas para pagamentos
  })

  tags = {
    Name        = "${var.project_name}-payments-queue"
    Type        = "PaymentsQueue"
  }
}

# Dead Letter Queue para Payments
resource "aws_sqs_queue" "payments_dlq" {
  name = "${var.project_name}-payments-dlq"

  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600 # 14 days
  receive_wait_time_seconds  = 0
  visibility_timeout_seconds = 30

  tags = {
    Name        = "${var.project_name}-payments-dlq"
    Type        = "PaymentsDLQ"
  }
}

# CloudWatch Alarms para SQS
resource "aws_cloudwatch_metric_alarm" "events_queue_high_messages" {
  alarm_name          = "${var.project_name}-events-queue-high-messages"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "ApproximateNumberOfVisibleMessages"
  namespace           = "AWS/SQS"
  period              = "300"
  statistic           = "Average"
  threshold           = "100"
  alarm_description   = "This metric monitors events queue message count"

  dimensions = {
    QueueName = aws_sqs_queue.events.name
  }

  tags = {
    Name        = "${var.project_name}-events-queue-alarm"
  }
}

resource "aws_cloudwatch_metric_alarm" "events_dlq_messages" {
  alarm_name          = "${var.project_name}-events-dlq-messages"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "ApproximateNumberOfVisibleMessages"
  namespace           = "AWS/SQS"
  period              = "300"
  statistic           = "Average"
  threshold           = "0"
  alarm_description   = "This metric monitors events DLQ for failed messages"

  dimensions = {
    QueueName = aws_sqs_queue.events_dlq.name
  }

  tags = {
    Name        = "${var.project_name}-events-dlq-alarm"
  }
}

# Outputs
output "s3_frontend_bucket_name" {
  description = "Nome do bucket S3 do frontend"
  value       = aws_s3_bucket.frontend.bucket
}

output "s3_frontend_bucket_arn" {
  description = "ARN do bucket S3 do frontend"
  value       = aws_s3_bucket.frontend.arn
}

output "s3_frontend_bucket_domain_name" {
  description = "Domain name do bucket S3 do frontend"
  value       = aws_s3_bucket.frontend.bucket_regional_domain_name
}

output "s3_frontend_website_endpoint" {
  description = "Website endpoint do bucket S3 do frontend"
  value       = var.allow_public_bucket ? aws_s3_bucket_website_configuration.frontend[0].website_endpoint : null
}

output "s3_application_bucket_name" {
  description = "Nome do bucket S3 da aplicação"
  value       = aws_s3_bucket.application.bucket
}

output "s3_application_bucket_arn" {
  description = "ARN do bucket S3 da aplicação"
  value       = aws_s3_bucket.application.arn
}

output "sqs_events_queue_url" {
  description = "URL da fila SQS de eventos"
  value       = aws_sqs_queue.events.url
}

output "sqs_events_queue_arn" {
  description = "ARN da fila SQS de eventos"
  value       = aws_sqs_queue.events.arn
}

output "sqs_events_dlq_url" {
  description = "URL da DLQ de eventos"
  value       = aws_sqs_queue.events_dlq.url
}

output "sqs_notifications_queue_url" {
  description = "URL da fila SQS de notificações"
  value       = aws_sqs_queue.notifications.url
}

output "sqs_notifications_queue_arn" {
  description = "ARN da fila SQS de notificações"
  value       = aws_sqs_queue.notifications.arn
}

output "sqs_notifications_dlq_url" {
  description = "URL da DLQ de notificações"
  value       = aws_sqs_queue.notifications_dlq.url
}

output "sqs_payments_queue_url" {
  description = "URL da fila SQS de pagamentos"
  value       = aws_sqs_queue.payments.url
}

output "sqs_payments_queue_arn" {
  description = "ARN da fila SQS de pagamentos"
  value       = aws_sqs_queue.payments.arn
}

output "sqs_payments_dlq_url" {
  description = "URL da DLQ de pagamentos"
  value       = aws_sqs_queue.payments_dlq.url
}