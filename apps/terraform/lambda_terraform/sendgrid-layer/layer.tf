# Build the layer zip file
resource "null_resource" "build_sendgrid_layer" {
  triggers = {
    requirements = filemd5("${path.module}/requirements.txt")
  }

  provisioner "local-exec" {
    command = "cd ${path.module} && ./build.ps1"
  }
}

# Create the Lambda layer
resource "aws_lambda_layer_version" "sendgrid_layer" {
  depends_on = [null_resource.build_sendgrid_layer]
  
  filename         = "${path.module}/sendgrid-layer.zip"
  layer_name       = "sendgrid-layer"
  description      = "SendGrid library for Lambda functions"
  
  compatible_runtimes = ["python3.9", "python3.10", "python3.11"]
  
  source_code_hash = filebase64sha256("${path.module}/sendgrid-layer.zip")
}

# Output the layer ARN for use in other resources
output "sendgrid_layer_arn" {
  value = aws_lambda_layer_version.sendgrid_layer.arn
}