# Reference the existing SQS queue
data "aws_sqs_queue" "existing_queue" {
  name = "send-tickets" # Replace with your actual queue name
}

# Create Lambda permission for SQS
resource "aws_lambda_permission" "sqs_permission" {
  statement_id  = "AllowSQSInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.lambda.function_name
  principal     = "sqs.amazonaws.com"
  source_arn    = data.aws_sqs_queue.existing_queue.arn
}

# Create event source mapping
resource "aws_lambda_event_source_mapping" "sqs_trigger" {
  event_source_arn = data.aws_sqs_queue.existing_queue.arn
  function_name    = aws_lambda_function.lambda.arn
  batch_size       = 1  # Number of messages to process in one batch
  enabled          = true
}

# Create archive for Lambda layer
data "archive_file" "lambda_layer" {
  type        = "zip"
  source_dir  = "${path.module}/sendgrid-layer"  # Directory containing the Python packages
  output_path = "lambda_layer.zip"
}

resource "aws_lambda_layer_version" "sendgrid_layer" {
  layer_name          = "SendGridLibLayer"
  description         = "Layer containing SendGrid library"
  filename            = data.archive_file.lambda_layer.output_path
  source_code_hash    = data.archive_file.lambda_layer.output_base64sha256
  compatible_runtimes = ["python3.13"]
}

# Reference the existing LabRole
data "aws_iam_role" "lab_role" {
  name = "LabRole"
}

data "archive_file" "lambda" {
  type        = "zip"
  source_file = "${path.module}/src/lambda.py"
  output_path = "lambda_function.zip"
}

resource "aws_lambda_function" "lambda" {
  filename          = data.archive_file.lambda.output_path
  function_name     = "python_terraform_lambda"
  role             = data.aws_iam_role.lab_role.arn
  
  source_code_hash = data.archive_file.lambda.output_base64sha256

  runtime = "python3.13"  # Using a supported Python version
  handler = "lambda.lambda_handler"

  environment {
    variables = {
      SENDGRID_API_KEY = var.sendgrid_api_key
      FROM_EMAIL       = var.from_email
    }
  }
}


