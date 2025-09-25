#!/bin/bash

# Kubernetes Automated Deployment Script
# Usage: ./k8s-deploy.sh [OPTIONS]

set -euo pipefail

# Default values
REGION="us-east-1"
SKIP_PACKER=false
SKIP_TERRAFORM=false
SKIP_CONTROL_PLANE=false
INSTANCE_TYPE="t3.medium"
ASG_DESIRED=2
VERBOSE=false
HELP=false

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
Kubernetes Automated Deployment Script

USAGE:
    ./k8s-deploy.sh [OPTIONS]

OPTIONS:
    --region REGION         AWS region (default: us-east-1)
    --instance-type TYPE    EC2 instance type (default: t3.medium)
    --asg-desired NUM       Desired ASG capacity (default: 2)
    --skip-packer          Skip Packer AMI creation
    --skip-terraform       Skip Terraform infrastructure provisioning
    --skip-control-plane   Skip control plane setup
    --verbose              Enable verbose output
    --help                 Show this help message

EXAMPLES:
    # Full deployment
    ./k8s-deploy.sh

    # Skip AMI creation (use existing AMI)
    ./k8s-deploy.sh --skip-packer

    # Deploy only infrastructure
    ./k8s-deploy.sh --skip-control-plane

    # Custom region and instance type
    ./k8s-deploy.sh --region us-west-2 --instance-type t3.large

PREREQUISITES:
    - AWS CLI configured with appropriate permissions
    - Packer installed (>= 1.8)
    - Terraform installed (>= 1.2)
    - SSH key pair available in AWS
EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --region)
            REGION="$2"
            shift 2
            ;;
        --instance-type)
            INSTANCE_TYPE="$2"
            shift 2
            ;;
        --asg-desired)
            ASG_DESIRED="$2"
            shift 2
            ;;
        --skip-packer)
            SKIP_PACKER=true
            shift
            ;;
        --skip-terraform)
            SKIP_TERRAFORM=true
            shift
            ;;
        --skip-control-plane)
            SKIP_CONTROL_PLANE=true
            shift
            ;;
        --verbose)
            VERBOSE=true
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

    # Check Packer (only if not skipping)
    if [[ "$SKIP_PACKER" == "false" ]]; then
        if ! command -v packer &> /dev/null; then
            error "Packer not found. Please install Packer or use --skip-packer."
            exit 1
        fi
    fi

    # Check Terraform (only if not skipping)
    if [[ "$SKIP_TERRAFORM" == "false" ]]; then
        if ! command -v terraform &> /dev/null; then
            error "Terraform not found. Please install Terraform or use --skip-terraform."
            exit 1
        fi
    fi

    info "✅ All prerequisites satisfied"
}

# Build AMI with Packer
build_ami() {
    if [[ "$SKIP_PACKER" == "true" ]]; then
        warn "Skipping Packer AMI build"

        # Try to find existing AMI
        log "Looking for existing K8s AMI..."
        AMI_ID=$(aws ec2 describe-images \
            --owners self \
            --filters "Name=name,Values=k8s-gold-ami-*" "Name=state,Values=available" \
            --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
            --output text \
            --region "$REGION")

        if [[ "$AMI_ID" == "None" || "$AMI_ID" == "" ]]; then
            error "No existing K8s AMI found. Remove --skip-packer or build AMI manually."
            exit 1
        fi

        info "Using existing AMI: $AMI_ID"
        return
    fi

    log "Building Kubernetes AMI with Packer..."

    cd kubernetes/packer

    # Validate Packer configuration
    if [[ "$VERBOSE" == "true" ]]; then
        packer validate k8s-ami.pkr.hcl
    else
        packer validate k8s-ami.pkr.hcl > /dev/null
    fi

    # Build AMI
    log "Starting Packer build (this may take 10-15 minutes)..."
    if [[ "$VERBOSE" == "true" ]]; then
        packer build -var "aws_region=$REGION" k8s-ami.pkr.hcl
    else
        packer build -var "aws_region=$REGION" k8s-ami.pkr.hcl | tee /tmp/packer-build.log
    fi

    # Extract AMI ID from output
    AMI_ID=$(grep "AMI:" /tmp/packer-build.log | tail -1 | cut -d' ' -f2 || echo "")
    if [[ -z "$AMI_ID" ]]; then
        # Try alternative extraction method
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
    cd - > /dev/null
}

# Deploy infrastructure with Terraform
deploy_infrastructure() {
    if [[ "$SKIP_TERRAFORM" == "true" ]]; then
        warn "Skipping Terraform infrastructure deployment"
        return
    fi

    log "Deploying infrastructure with Terraform..."

    cd kubernetes/terraform

    # Initialize Terraform
    log "Initializing Terraform..."
    if [[ "$VERBOSE" == "true" ]]; then
        terraform init
    else
        terraform init > /dev/null
    fi

    # Validate configuration
    terraform validate > /dev/null

    # Plan deployment
    log "Creating Terraform plan..."
    TF_VARS=(
        "-var=ami_id=$AMI_ID"
        "-var=aws_region=$REGION"
        "-var=instance_type=$INSTANCE_TYPE"
        "-var=asg_desired=$ASG_DESIRED"
    )

    if [[ "$VERBOSE" == "true" ]]; then
        terraform plan "${TF_VARS[@]}"
    else
        terraform plan "${TF_VARS[@]}" > /dev/null
    fi

    # Apply configuration
    log "Applying Terraform configuration (this may take 5-10 minutes)..."
    if [[ "$VERBOSE" == "true" ]]; then
        terraform apply -auto-approve "${TF_VARS[@]}"
    else
        terraform apply -auto-approve "${TF_VARS[@]}" | tee /tmp/terraform-apply.log
    fi

    # Extract outputs
    VPC_ID=$(terraform output -raw vpc_id)
    SUBNET_IDS=$(terraform output -json public_subnet_ids | jq -r '.[]' | head -1)
    CONTROL_PLANE_SG=$(terraform output -raw security_group_controlplane_id)
    IAM_INSTANCE_PROFILE=$(terraform output -raw iam_instance_profile_name)
    ASG_NAME=$(terraform output -raw asg_name)

    info "✅ Infrastructure deployed successfully"
    info "VPC ID: $VPC_ID"
    info "Subnet ID: $SUBNET_IDS"
    info "ASG Name: $ASG_NAME"

    cd - > /dev/null
}

# Deploy control plane
deploy_control_plane() {
    if [[ "$SKIP_CONTROL_PLANE" == "true" ]]; then
        warn "Skipping control plane deployment"
        info "Manual steps required:"
        info "1. Create control plane instance using AMI: $AMI_ID"
        info "2. Run: sudo kubeadm init --pod-network-cidr=10.244.0.0/16"
        info "3. Install CNI (Flannel)"
        info "4. Store join command in SSM parameter: /k8s/join-command"
        return
    fi

    log "Deploying Kubernetes control plane..."

    # Create key pair if it doesn't exist
    KEY_NAME="k8s-control-plane-key"
    if ! aws ec2 describe-key-pairs --key-names "$KEY_NAME" --region "$REGION" &> /dev/null; then
        log "Creating SSH key pair..."
        aws ec2 create-key-pair \
            --key-name "$KEY_NAME" \
            --query 'KeyMaterial' \
            --output text \
            --region "$REGION" > ~/.ssh/"$KEY_NAME.pem"
        chmod 600 ~/.ssh/"$KEY_NAME.pem"
        info "✅ SSH key saved to ~/.ssh/$KEY_NAME.pem"
    fi

    # Create control plane instance
    log "Creating control plane instance..."
    CONTROL_PLANE_ID=$(aws ec2 run-instances \
        --image-id "$AMI_ID" \
        --instance-type "$INSTANCE_TYPE" \
        --subnet-id "$SUBNET_IDS" \
        --security-group-ids "$CONTROL_PLANE_SG" \
        --iam-instance-profile "Name=$IAM_INSTANCE_PROFILE" \
        --associate-public-ip-address \
        --key-name "$KEY_NAME" \
        --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=k8s-control-plane},{Key=Role,Value=control-plane}]" \
        --region "$REGION" \
        --query 'Instances[0].InstanceId' \
        --output text)

    if [[ -z "$CONTROL_PLANE_ID" ]]; then
        error "Failed to create control plane instance"
        exit 1
    fi

    info "Control plane instance created: $CONTROL_PLANE_ID"

    # Wait for instance to be running
    log "Waiting for control plane instance to be running..."
    aws ec2 wait instance-running --instance-ids "$CONTROL_PLANE_ID" --region "$REGION"

    # Get instance IP
    CONTROL_PLANE_IP=$(aws ec2 describe-instances \
        --instance-ids "$CONTROL_PLANE_ID" \
        --region "$REGION" \
        --query 'Reservations[0].Instances[0].PublicIpAddress' \
        --output text)

    CONTROL_PLANE_PRIVATE_IP=$(aws ec2 describe-instances \
        --instance-ids "$CONTROL_PLANE_ID" \
        --region "$REGION" \
        --query 'Reservations[0].Instances[0].PrivateIpAddress' \
        --output text)

    info "Control plane public IP: $CONTROL_PLANE_IP"
    info "Control plane private IP: $CONTROL_PLANE_PRIVATE_IP"

    # Wait for SSH to be available
    log "Waiting for SSH to be available (may take 2-3 minutes)..."
    for i in {1..30}; do
        if ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/"$KEY_NAME.pem" ubuntu@"$CONTROL_PLANE_IP" echo "SSH is ready" &> /dev/null; then
            break
        fi
        sleep 10
        if [[ $i -eq 30 ]]; then
            error "SSH connection timeout"
            exit 1
        fi
    done

    info "✅ SSH connection established"

    # Initialize Kubernetes cluster
    log "Initializing Kubernetes cluster..."
    ssh -o StrictHostKeyChecking=no -i ~/.ssh/"$KEY_NAME.pem" ubuntu@"$CONTROL_PLANE_IP" << EOF
set -euo pipefail

# Initialize cluster
sudo kubeadm init --pod-network-cidr=10.244.0.0/16 --apiserver-advertise-address=$CONTROL_PLANE_PRIVATE_IP

# Setup kubectl for ubuntu user
mkdir -p \$HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf \$HOME/.kube/config
sudo chown \$(id -u):\$(id -g) \$HOME/.kube/config

# Install Flannel CNI
kubectl apply -f https://raw.githubusercontent.com/flannel-io/flannel/master/Documentation/kube-flannel.yml

# Generate join command and store in SSM
JOIN_COMMAND=\$(sudo kubeadm token create --print-join-command)
aws ssm put-parameter \\
    --name "/k8s/join-command" \\
    --value "\$JOIN_COMMAND" \\
    --type "String" \\
    --overwrite \\
    --region $REGION

echo "Kubernetes cluster initialized successfully!"
echo "Join command stored in SSM parameter: /k8s/join-command"
EOF

    info "✅ Kubernetes control plane deployed successfully"

    # Wait a bit for worker nodes to join
    log "Waiting for worker nodes to join the cluster..."
    sleep 60

    # Check cluster status
    log "Checking cluster status..."
    ssh -o StrictHostKeyChecking=no -i ~/.ssh/"$KEY_NAME.pem" ubuntu@"$CONTROL_PLANE_IP" << 'EOF'
echo "=== Cluster Nodes ==="
kubectl get nodes

echo -e "\n=== System Pods ==="
kubectl get pods -n kube-system

echo -e "\n=== Cluster Info ==="
kubectl cluster-info
EOF
}

# Main deployment function
main() {
    log "Starting Kubernetes automated deployment"
    info "Region: $REGION"
    info "Instance Type: $INSTANCE_TYPE"
    info "ASG Desired Capacity: $ASG_DESIRED"

    check_prerequisites
    build_ami
    deploy_infrastructure
    deploy_control_plane

    log "🎉 Kubernetes deployment completed successfully!"

    if [[ "$SKIP_CONTROL_PLANE" == "false" ]]; then
        info "Cluster Access:"
        info "SSH to control plane: ssh -i ~/.ssh/k8s-control-plane-key.pem ubuntu@$CONTROL_PLANE_IP"
        info "Copy kubeconfig locally: scp -i ~/.ssh/k8s-control-plane-key.pem ubuntu@$CONTROL_PLANE_IP:~/.kube/config ~/.kube/config"

        echo
        log "Next steps:"
        info "1. Test the cluster: kubectl get nodes"
        info "2. Deploy applications: kubectl create deployment nginx --image=nginx"
        info "3. Scale worker nodes via ASG in AWS Console"
    fi
}

# Run main function
main "$@"