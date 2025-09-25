#!/bin/bash

# Infrastructure Deployment Script - Phase 1 & 2 Integration
# This script deploys the integrated Terraform infrastructure

set -euo pipefail

# Configuration
PROJECT_NAME="ticketing-platform"
REGION="us-east-1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1" >&2
}

info() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] INFO:${NC} $1"
}

# Help function
show_help() {
    cat << EOF
Infrastructure Deployment Script

USAGE:
    ./deploy-infrastructure.sh [OPTIONS]

OPTIONS:
    --region REGION      AWS region - default: us-east-1
    --project NAME       Project name - default: ticketing-platform
    --skip-ami          Skip AMI creation
    --help              Show this help

EXAMPLES:
    # Deploy infrastructure
    ./deploy-infrastructure.sh

    # Deploy with custom region
    ./deploy-infrastructure.sh --region us-west-2

    # Skip AMI creation (use existing)
    ./deploy-infrastructure.sh --skip-ami
EOF
}

# Parse arguments
SKIP_AMI=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --region)
            REGION="$2"
            shift 2
            ;;
        --project)
            PROJECT_NAME="$2"
            shift 2
            ;;
        --skip-ami)
            SKIP_AMI=true
            shift
            ;;
        --help)
            show_help
            exit 0
            ;;
        *)
            error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."

    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        error "AWS CLI not found. Please install AWS CLI."
        exit 1
    fi

    # Check AWS credentials
    if ! aws sts get-caller-identity &> /dev/null; then
        error "AWS credentials not configured. Please run 'aws configure'."
        exit 1
    fi

    # Check Terraform
    if ! command -v terraform &> /dev/null; then
        error "Terraform not found. Please install Terraform."
        exit 1
    fi

    # Check Packer (if not skipping AMI)
    if [[ "$SKIP_AMI" == "false" ]]; then
        if ! command -v packer &> /dev/null; then
            warn "Packer not found. AMI creation will be skipped."
            SKIP_AMI=true
        fi
    fi

    info "✅ Prerequisites check passed"
}

# Check if SSH key exists
check_ssh_key() {
    if [[ ! -f ~/.ssh/id_rsa.pub ]]; then
        warn "SSH public key not found at ~/.ssh/id_rsa.pub"
        read -p "Do you want to generate a new SSH key? (y/n): " -r
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa -N ""
            info "✅ SSH key generated"
        else
            error "SSH key is required for EC2 instances"
            exit 1
        fi
    fi
}

# Create AMI with Packer
create_ami() {
    if [[ "$SKIP_AMI" == "true" ]]; then
        warn "Skipping AMI creation"
        return 0
    fi

    log "Creating Kubernetes AMI with Packer..."

    cd "$PROJECT_ROOT/kubernetes/packer"

    # Validate Packer configuration
    packer validate k8s-ami.json

    # Build AMI
    log "Building AMI (this may take 10-15 minutes)..."
    packer build -var "aws_region=$REGION" k8s-ami.json | tee /tmp/packer-build.log

    # Extract AMI ID
    AMI_ID=$(grep "AMI:" /tmp/packer-build.log | tail -1 | cut -d' ' -f2 || echo "")

    if [[ -z "$AMI_ID" ]]; then
        # Try alternative method
        AMI_ID=$(aws ec2 describe-images \
            --owners self \
            --filters "Name=name,Values=k8s-gold-ami-*" "Name=state,Values=available" \
            --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
            --output text \
            --region "$REGION")
    fi

    if [[ -z "$AMI_ID" || "$AMI_ID" == "None" ]]; then
        error "Failed to create or find AMI"
        exit 1
    fi

    info "✅ AMI created: $AMI_ID"
    echo "$AMI_ID" > /tmp/ami-id.txt

    cd - > /dev/null
}

# Deploy with Terraform
deploy_terraform() {
    log "Deploying infrastructure with Terraform..."

    cd "$PROJECT_ROOT/infrastructure/terraform"

    # Get AMI ID
    if [[ -f /tmp/ami-id.txt ]]; then
        AMI_ID=$(cat /tmp/ami-id.txt)
    else
        # Try to find existing AMI
        AMI_ID=$(aws ec2 describe-images \
            --owners self \
            --filters "Name=name,Values=k8s-gold-ami-*" "Name=state,Values=available" \
            --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
            --output text \
            --region "$REGION")

        if [[ "$AMI_ID" == "None" || -z "$AMI_ID" ]]; then
            warn "No Kubernetes AMI found, using Ubuntu AMI"
            AMI_ID=""
        fi
    fi

    # Initialize Terraform
    log "Initializing Terraform..."
    terraform init

    # Validate configuration
    terraform validate

    # Create terraform.tfvars with dynamic values
    cat > terraform.tfvars << EOF
# Generated by deploy-infrastructure.sh
project_name = "$PROJECT_NAME"
aws_region   = "$REGION"

# Infrastructure Configuration
enable_nat_gateway         = true
enable_multi_az           = false
enable_deletion_protection = false

# Kubernetes Configuration
worker_min_size         = 1
worker_max_size         = 6
worker_desired_capacity = 2
worker_instance_type    = "t3.medium"
control_plane_instance_type = "t3.medium"

# Database Configuration
db_instance_class = "db.t3.micro"

# Storage Configuration
allow_public_s3_bucket = false
EOF

    # Plan deployment
    log "Creating Terraform plan..."
    terraform plan -var-file=terraform.tfvars -out=tfplan

    # Apply configuration
    log "Applying Terraform configuration..."
    terraform apply tfplan

    # Get outputs
    log "Retrieving Terraform outputs..."
    terraform output > /tmp/terraform-outputs.txt

    info "✅ Infrastructure deployed successfully"

    cd - > /dev/null
}

# Update Kubernetes configs with real values
update_k8s_configs() {
    log "Updating Kubernetes configurations with infrastructure values..."

    cd "$PROJECT_ROOT/infrastructure/terraform"

    # Get database endpoint
    DB_ENDPOINT=$(terraform output -raw rds_endpoint 2>/dev/null || echo "")
    SECRETS_NAME=$(terraform output -raw secrets_manager_secret_name 2>/dev/null || echo "")
    SQS_EVENTS=$(terraform output -raw sqs_events_queue_url 2>/dev/null || echo "")
    SQS_NOTIFICATIONS=$(terraform output -raw sqs_notifications_queue_url 2>/dev/null || echo "")
    SQS_PAYMENTS=$(terraform output -raw sqs_payments_queue_url 2>/dev/null || echo "")

    cd - > /dev/null

    if [[ -n "$DB_ENDPOINT" ]]; then
        log "Updating database configuration..."

        # Update ConfigMap - Database
        sed -i "s/change-me.rds.amazonaws.com/$DB_ENDPOINT/g" \
            "$PROJECT_ROOT/kubernetes/manifests/configs/database-config.yaml"

        # Update MemoryDB endpoint (placeholder - will be updated when MemoryDB is deployed)
        # sed -i "s/change-me.memorydb.us-east-1.amazonaws.com/MEMORYDB_ENDPOINT/g" \
        #     "$PROJECT_ROOT/kubernetes/manifests/configs/database-config.yaml"
    fi

    if [[ -n "$SQS_EVENTS" ]]; then
        sed -i "s|EVENTS_QUEUE_URL: \"change-me\"|EVENTS_QUEUE_URL: \"$SQS_EVENTS\"|g" \
            "$PROJECT_ROOT/kubernetes/manifests/configs/database-config.yaml"
    fi

    if [[ -n "$SQS_NOTIFICATIONS" ]]; then
        sed -i "s|NOTIFICATIONS_QUEUE_URL: \"change-me\"|NOTIFICATIONS_QUEUE_URL: \"$SQS_NOTIFICATIONS\"|g" \
            "$PROJECT_ROOT/kubernetes/manifests/configs/database-config.yaml"
    fi

    if [[ -n "$SQS_PAYMENTS" ]]; then
        sed -i "s|PAYMENTS_QUEUE_URL: \"change-me\"|PAYMENTS_QUEUE_URL: \"$SQS_PAYMENTS\"|g" \
            "$PROJECT_ROOT/kubernetes/manifests/configs/database-config.yaml"
    fi

    # Update secrets with real database password from Secrets Manager
    if [[ -n "$SECRETS_NAME" ]]; then
        log "Retrieving database password from Secrets Manager..."

        DB_PASSWORD=$(aws secretsmanager get-secret-value \
            --secret-id "$SECRETS_NAME" \
            --region "$REGION" \
            --query 'SecretString' \
            --output text | jq -r '.password' 2>/dev/null || echo "")

        if [[ -n "$DB_PASSWORD" ]]; then
            DB_PASSWORD_B64=$(echo -n "$DB_PASSWORD" | base64 -w 0)
            sed -i "s/DB_PASSWORD: Y2hhbmdlLW1l/DB_PASSWORD: $DB_PASSWORD_B64/g" \
                "$PROJECT_ROOT/kubernetes/manifests/configs/database-config.yaml"
        fi
    fi

    info "✅ Kubernetes configurations updated"
}

# Summary function
show_summary() {
    log "🎉 Infrastructure deployment completed!"
    echo
    info "Deployment Summary:"
    info "==================="
    info "Project: $PROJECT_NAME"
    info "Region: $REGION"

    if [[ -f /tmp/terraform-outputs.txt ]]; then
        echo
        info "Infrastructure Outputs:"
        cat /tmp/terraform-outputs.txt | while read line; do
            info "  $line"
        done
    fi

    echo
    info "Next Steps:"
    info "1. Deploy Kubernetes cluster: ./scripts/deploy-k8s-cluster.sh"
    info "2. Build and push container images: ./scripts/build-images.sh"
    info "3. Deploy microservices: ./scripts/deploy-services.sh"
    info "4. Check status: ./k8s-status.sh"

    echo
    info "Configuration files updated:"
    info "  - kubernetes/manifests/configs/database-config.yaml"

    # Clean up temporary files
    rm -f /tmp/ami-id.txt /tmp/packer-build.log /tmp/terraform-outputs.txt
}

# Main function
main() {
    log "🚀 Starting infrastructure deployment"
    log "Project: $PROJECT_NAME, Region: $REGION"

    check_prerequisites
    check_ssh_key
    create_ami
    deploy_terraform
    update_k8s_configs
    show_summary
}

# Error handling
trap 'error "Script failed on line $LINENO"' ERR

# Run main function
main "$@"