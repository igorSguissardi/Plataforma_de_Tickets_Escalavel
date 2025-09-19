# AWS Lambda Email Notification Service

This project sets up an AWS Lambda function that sends email notifications using SendGrid when triggered by SQS messages.

## Security Setup

### Initial Setup

1. Copy the example variables file:

   ```powershell
   Copy-Item terraform.tfvars.example terraform.tfvars
   ```

2. Edit `terraform.tfvars` with your credentials:
   - AWS credentials from AWS Learner Lab
   - SendGrid API key
   - Sender email address

### Updating AWS Credentials

Since you're using AWS Learner Lab, credentials need to be updated regularly. Use the provided script:

```powershell
.\update_credentials.ps1 -AccessKey "YOUR_ACCESS_KEY" -SecretKey "YOUR_SECRET_KEY" -SessionToken "YOUR_SESSION_TOKEN"
```

### Security Best Practices

1. Never commit `terraform.tfvars` to version control
2. Keep your SendGrid API key confidential
3. Regularly rotate your SendGrid API key
4. AWS Learner Lab credentials expire - update them as needed

## Deployment

After setting up your credentials, deploy with:

```powershell
terraform init
terraform plan
terraform apply
```

Note: Always run `terraform plan` before `apply` to review changes.

## Local Development

1. Make sure you have Terraform installed
2. Set up your credentials in `terraform.tfvars`
3. Install AWS CLI (optional, for AWS resources management)

## Security Notes

- The `.gitignore` file is configured to prevent committing sensitive files
- Sensitive variables are marked as such in Terraform
- Environment variables in Lambda are encrypted at rest
- AWS IAM roles follow least privilege principle
