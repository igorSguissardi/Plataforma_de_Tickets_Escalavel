# Update AWS credentials from AWS Learner Lab
# Save this as update_credentials.ps1

param(
    [string]$AccessKey,
    [string]$SecretKey,
    [string]$SessionToken
)

$tfvarsContent = Get-Content .\terraform.tfvars -Raw
$tfvarsContent = $tfvarsContent -replace '(?m)^aws_access_key\s*=\s*"[^"]*"', "aws_access_key     = `"$AccessKey`""
$tfvarsContent = $tfvarsContent -replace '(?m)^aws_secret_key\s*=\s*"[^"]*"', "aws_secret_key     = `"$SecretKey`""
$tfvarsContent = $tfvarsContent -replace '(?m)^aws_session_token\s*=\s*"[^"]*"', "aws_session_token  = `"$SessionToken`""

$tfvarsContent | Set-Content .\terraform.tfvars

Write-Host "AWS credentials updated in terraform.tfvars"