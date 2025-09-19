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
  region = "us-east-1"  # Or your preferred region
  access_key = var.aws_access_key
  secret_key = var.aws_secret_key
  token      = var.aws_session_token  # Required for AWS Learner Lab
}