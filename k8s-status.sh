#!/bin/bash

# Kubernetes Status Script
# Usage: ./k8s-status.sh [OPTIONS]

set -euo pipefail

# Default values
REGION="us-east-1"
VERBOSE=false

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
Kubernetes Status Check Script

USAGE:
    ./k8s-status.sh [OPTIONS]

OPTIONS:
    --region REGION    AWS region (default: us-east-1)
    --verbose          Enable verbose output
    --help             Show this help message

EXAMPLES:
    # Check status in default region
    ./k8s-status.sh

    # Check status in specific region
    ./k8s-status.sh --region us-west-2

    # Verbose output
    ./k8s-status.sh --verbose
EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --region)
            REGION="$2"
            shift 2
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

# Check AWS connectivity
check_aws_connectivity() {
    log "Checking AWS connectivity..."

    if ! aws sts get-caller-identity --region "$REGION" &> /dev/null; then
        error "Cannot connect to AWS. Please check your credentials and region."
        exit 1
    fi

    ACCOUNT_ID=$(aws sts get-caller-identity --query 'Account' --output text --region "$REGION")
    USER_ARN=$(aws sts get-caller-identity --query 'Arn' --output text --region "$REGION")

    info "✅ Connected to AWS"
    info "Account ID: $ACCOUNT_ID"
    info "User/Role: $USER_ARN"
    info "Region: $REGION"
}

# Check AMIs
check_amis() {
    log "Checking Kubernetes AMIs..."

    AMI_COUNT=$(aws ec2 describe-images \
        --owners self \
        --filters "Name=name,Values=k8s-gold-ami-*" "Name=state,Values=available" \
        --query 'length(Images)' \
        --output text \
        --region "$REGION" 2>/dev/null || echo "0")

    if [[ "$AMI_COUNT" -eq 0 ]]; then
        warn "No Kubernetes AMIs found"
        echo "  ❌ No k8s-gold-ami-* AMIs available"
    else
        info "✅ Found $AMI_COUNT Kubernetes AMI(s)"

        if [[ "$VERBOSE" == "true" ]]; then
            aws ec2 describe-images \
                --owners self \
                --filters "Name=name,Values=k8s-gold-ami-*" "Name=state,Values=available" \
                --query 'Images[].[ImageId,Name,CreationDate]' \
                --output table \
                --region "$REGION" 2>/dev/null || true
        fi

        # Get latest AMI
        LATEST_AMI=$(aws ec2 describe-images \
            --owners self \
            --filters "Name=name,Values=k8s-gold-ami-*" "Name=state,Values=available" \
            --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
            --output text \
            --region "$REGION" 2>/dev/null || echo "None")

        if [[ "$LATEST_AMI" != "None" ]]; then
            info "Latest AMI: $LATEST_AMI"
        fi
    fi
}

# Check control plane
check_control_plane() {
    log "Checking control plane instance..."

    CONTROL_PLANE_DATA=$(aws ec2 describe-instances \
        --region "$REGION" \
        --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running,stopped,stopping,pending" \
        --query 'Reservations[].Instances[].[InstanceId,State.Name,PublicIpAddress,PrivateIpAddress,InstanceType]' \
        --output text 2>/dev/null || echo "")

    if [[ -z "$CONTROL_PLANE_DATA" ]]; then
        warn "No control plane instance found"
        echo "  ❌ No instance with tag Name=k8s-control-plane"
    else
        info "✅ Control plane instance found"

        read -r INSTANCE_ID STATE PUBLIC_IP PRIVATE_IP INSTANCE_TYPE <<< "$CONTROL_PLANE_DATA"

        echo "  Instance ID: $INSTANCE_ID"
        echo "  State: $STATE"
        echo "  Instance Type: $INSTANCE_TYPE"
        echo "  Public IP: ${PUBLIC_IP:-'None'}"
        echo "  Private IP: ${PRIVATE_IP:-'None'}"

        # Check if instance is accessible
        if [[ "$STATE" == "running" && -n "$PUBLIC_IP" && "$PUBLIC_IP" != "None" ]]; then
            echo -n "  SSH Access: "
            if timeout 5 nc -z "$PUBLIC_IP" 22 2>/dev/null; then
                echo "✅ Port 22 open"
            else
                echo "❌ Port 22 not accessible"
            fi

            echo -n "  API Server: "
            if timeout 5 nc -z "$PUBLIC_IP" 6443 2>/dev/null; then
                echo "✅ Port 6443 open"
            else
                echo "❌ Port 6443 not accessible"
            fi
        fi
    fi
}

# Check VPC resources
check_vpc_resources() {
    log "Checking VPC resources..."

    # Check VPCs with k8s tags
    VPC_DATA=$(aws ec2 describe-vpcs \
        --filters "Name=tag:Name,Values=*k8s*" \
        --query 'Vpcs[].[VpcId,CidrBlock,State]' \
        --output text \
        --region "$REGION" 2>/dev/null || echo "")

    if [[ -z "$VPC_DATA" ]]; then
        warn "No Kubernetes VPC found"
        echo "  ❌ No VPC with k8s in tags"
    else
        info "✅ Kubernetes VPC found"

        while IFS=$'\t' read -r VPC_ID CIDR STATE; do
            echo "  VPC ID: $VPC_ID"
            echo "  CIDR: $CIDR"
            echo "  State: $STATE"

            # Check subnets
            SUBNET_COUNT=$(aws ec2 describe-subnets \
                --filters "Name=vpc-id,Values=$VPC_ID" \
                --query 'length(Subnets)' \
                --output text \
                --region "$REGION" 2>/dev/null || echo "0")

            echo "  Subnets: $SUBNET_COUNT"

            # Check security groups
            SG_COUNT=$(aws ec2 describe-security-groups \
                --filters "Name=vpc-id,Values=$VPC_ID" "Name=group-name,Values=k8s-*" \
                --query 'length(SecurityGroups)' \
                --output text \
                --region "$REGION" 2>/dev/null || echo "0")

            echo "  K8s Security Groups: $SG_COUNT"

        done <<< "$VPC_DATA"
    fi
}

# Check Auto Scaling Group
check_asg() {
    log "Checking Auto Scaling Group..."

    ASG_DATA=$(aws autoscaling describe-auto-scaling-groups \
        --region "$REGION" \
        --query 'AutoScalingGroups[?starts_with(AutoScalingGroupName, `k8s-`)].[AutoScalingGroupName,DesiredCapacity,MinSize,MaxSize,length(Instances)]' \
        --output text 2>/dev/null || echo "")

    if [[ -z "$ASG_DATA" ]]; then
        warn "No Kubernetes Auto Scaling Group found"
        echo "  ❌ No ASG with name starting with 'k8s-'"
    else
        info "✅ Kubernetes Auto Scaling Group found"

        while IFS=$'\t' read -r ASG_NAME DESIRED MIN_SIZE MAX_SIZE CURRENT_INSTANCES; do
            echo "  ASG Name: $ASG_NAME"
            echo "  Desired Capacity: $DESIRED"
            echo "  Min Size: $MIN_SIZE"
            echo "  Max Size: $MAX_SIZE"
            echo "  Current Instances: $CURRENT_INSTANCES"

            # Check instance health
            if [[ "$CURRENT_INSTANCES" -gt 0 ]]; then
                HEALTHY_INSTANCES=$(aws autoscaling describe-auto-scaling-groups \
                    --auto-scaling-group-names "$ASG_NAME" \
                    --region "$REGION" \
                    --query 'AutoScalingGroups[0].Instances[?HealthStatus==`Healthy`] | length(@)' \
                    --output text 2>/dev/null || echo "0")

                echo "  Healthy Instances: $HEALTHY_INSTANCES/$CURRENT_INSTANCES"
            fi

        done <<< "$ASG_DATA"
    fi
}

# Check IAM resources
check_iam_resources() {
    log "Checking IAM resources..."

    # Check IAM roles
    IAM_ROLES=$(aws iam list-roles \
        --query 'Roles[?starts_with(RoleName, `k8s-`)].RoleName' \
        --output text 2>/dev/null || echo "")

    if [[ -z "$IAM_ROLES" || "$IAM_ROLES" == "None" ]]; then
        warn "No Kubernetes IAM roles found"
        echo "  ❌ No roles with name starting with 'k8s-'"
    else
        info "✅ Kubernetes IAM roles found"

        for ROLE_NAME in $IAM_ROLES; do
            echo "  Role: $ROLE_NAME"

            # Check instance profiles
            INSTANCE_PROFILES=$(aws iam list-instance-profiles-for-role \
                --role-name "$ROLE_NAME" \
                --query 'InstanceProfiles[].InstanceProfileName' \
                --output text 2>/dev/null || echo "")

            if [[ -n "$INSTANCE_PROFILES" && "$INSTANCE_PROFILES" != "None" ]]; then
                echo "    Instance Profiles: $INSTANCE_PROFILES"
            fi
        done
    fi
}

# Check SSM parameters
check_ssm_parameters() {
    log "Checking SSM parameters..."

    # Check join command parameter
    if aws ssm get-parameter --name "/k8s/join-command" --region "$REGION" &> /dev/null; then
        info "✅ Join command parameter exists"
        echo "  Parameter: /k8s/join-command"

        if [[ "$VERBOSE" == "true" ]]; then
            PARAMETER_VALUE=$(aws ssm get-parameter \
                --name "/k8s/join-command" \
                --with-decryption \
                --query 'Parameter.Value' \
                --output text \
                --region "$REGION" 2>/dev/null || echo "")

            if [[ -n "$PARAMETER_VALUE" ]]; then
                echo "  Value: $PARAMETER_VALUE"
            fi
        fi
    else
        warn "Join command parameter not found"
        echo "  ❌ Parameter /k8s/join-command does not exist"
    fi
}

# Check SSH keys
check_ssh_keys() {
    log "Checking SSH key pairs..."

    KEY_NAME="k8s-control-plane-key"

    # Check AWS key pair
    if aws ec2 describe-key-pairs --key-names "$KEY_NAME" --region "$REGION" &> /dev/null; then
        info "✅ SSH key pair exists in AWS"
        echo "  Key Name: $KEY_NAME"
    else
        warn "SSH key pair not found in AWS"
        echo "  ❌ Key pair '$KEY_NAME' does not exist"
    fi

    # Check local private key
    if [[ -f ~/.ssh/"$KEY_NAME.pem" ]]; then
        info "✅ Local private key exists"
        echo "  Path: ~/.ssh/$KEY_NAME.pem"

        # Check permissions
        PERMS=$(stat -c %a ~/.ssh/"$KEY_NAME.pem" 2>/dev/null || echo "")
        if [[ "$PERMS" == "600" ]]; then
            echo "  Permissions: ✅ $PERMS (secure)"
        else
            echo "  Permissions: ⚠️ $PERMS (should be 600)"
        fi
    else
        warn "Local private key not found"
        echo "  ❌ File ~/.ssh/$KEY_NAME.pem does not exist"
    fi
}

# Cluster connectivity test
test_cluster_connectivity() {
    log "Testing cluster connectivity..."

    # Check if we can find the control plane
    CONTROL_PLANE_IP=$(aws ec2 describe-instances \
        --region "$REGION" \
        --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
        --query 'Reservations[].Instances[].PublicIpAddress' \
        --output text 2>/dev/null || echo "")

    if [[ -z "$CONTROL_PLANE_IP" || "$CONTROL_PLANE_IP" == "None" ]]; then
        warn "Cannot test cluster connectivity - control plane not running"
        return
    fi

    KEY_FILE="~/.ssh/k8s-control-plane-key.pem"

    if [[ ! -f ~/.ssh/k8s-control-plane-key.pem ]]; then
        warn "Cannot test cluster connectivity - SSH key not found"
        return
    fi

    info "Testing SSH connection to control plane..."

    if timeout 10 ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-control-plane-key.pem ubuntu@"$CONTROL_PLANE_IP" "echo 'SSH connection successful'" &> /dev/null; then
        info "✅ SSH connection successful"

        # Test kubectl access
        info "Testing kubectl access..."
        KUBECTL_OUTPUT=$(timeout 10 ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-control-plane-key.pem ubuntu@"$CONTROL_PLANE_IP" "kubectl get nodes --no-headers 2>/dev/null | wc -l" 2>/dev/null || echo "0")

        if [[ "$KUBECTL_OUTPUT" -gt 0 ]]; then
            info "✅ Kubectl access successful"
            echo "  Nodes in cluster: $KUBECTL_OUTPUT"

            if [[ "$VERBOSE" == "true" ]]; then
                echo "  Node details:"
                timeout 10 ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i ~/.ssh/k8s-control-plane-key.pem ubuntu@"$CONTROL_PLANE_IP" "kubectl get nodes -o wide" 2>/dev/null || echo "    Failed to get node details"
            fi
        else
            warn "Kubectl access failed or no nodes found"
        fi
    else
        warn "SSH connection failed"
    fi
}

# Generate summary report
generate_summary() {
    echo
    log "=== KUBERNETES CLUSTER STATUS SUMMARY ==="
    echo

    # Quick health check
    local healthy=0
    local total=8

    # Check each component
    if aws ec2 describe-images --owners self --filters "Name=name,Values=k8s-gold-ami-*" --query 'length(Images)' --output text --region "$REGION" 2>/dev/null | grep -q -v "^0$"; then
        echo "✅ AMIs: Available"
        ((healthy++))
    else
        echo "❌ AMIs: Not found"
    fi

    if aws ec2 describe-instances --region "$REGION" --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" --query 'length(Reservations[].Instances[])' --output text 2>/dev/null | grep -q -v "^0$"; then
        echo "✅ Control Plane: Running"
        ((healthy++))
    else
        echo "❌ Control Plane: Not running"
    fi

    if aws ec2 describe-vpcs --filters "Name=tag:Name,Values=*k8s*" --query 'length(Vpcs)' --output text --region "$REGION" 2>/dev/null | grep -q -v "^0$"; then
        echo "✅ VPC: Available"
        ((healthy++))
    else
        echo "❌ VPC: Not found"
    fi

    if aws autoscaling describe-auto-scaling-groups --region "$REGION" --query 'length(AutoScalingGroups[?starts_with(AutoScalingGroupName, `k8s-`)])' --output text 2>/dev/null | grep -q -v "^0$"; then
        echo "✅ ASG: Available"
        ((healthy++))
    else
        echo "❌ ASG: Not found"
    fi

    if aws iam list-roles --query 'length(Roles[?starts_with(RoleName, `k8s-`)])' --output text 2>/dev/null | grep -q -v "^0$"; then
        echo "✅ IAM Roles: Available"
        ((healthy++))
    else
        echo "❌ IAM Roles: Not found"
    fi

    if aws ssm get-parameter --name "/k8s/join-command" --region "$REGION" &> /dev/null; then
        echo "✅ SSM Parameters: Available"
        ((healthy++))
    else
        echo "❌ SSM Parameters: Not found"
    fi

    if aws ec2 describe-key-pairs --key-names "k8s-control-plane-key" --region "$REGION" &> /dev/null; then
        echo "✅ SSH Keys (AWS): Available"
        ((healthy++))
    else
        echo "❌ SSH Keys (AWS): Not found"
    fi

    if [[ -f ~/.ssh/k8s-control-plane-key.pem ]]; then
        echo "✅ SSH Keys (Local): Available"
        ((healthy++))
    else
        echo "❌ SSH Keys (Local): Not found"
    fi

    echo
    local percentage=$((healthy * 100 / total))
    info "Overall Health: $healthy/$total components ($percentage%)"

    if [[ $healthy -eq $total ]]; then
        echo "🎉 Cluster appears to be fully operational!"
    elif [[ $healthy -gt $((total/2)) ]]; then
        echo "⚠️ Cluster is partially operational"
    else
        echo "❌ Cluster appears to have significant issues"
    fi
}

# Main status check function
main() {
    log "Starting Kubernetes status check"
    info "Region: $REGION"

    echo "=" | awk '{for(i=1;i<=60;i++) printf "="}; END{print ""}'

    check_aws_connectivity
    echo
    check_amis
    echo
    check_control_plane
    echo
    check_vpc_resources
    echo
    check_asg
    echo
    check_iam_resources
    echo
    check_ssm_parameters
    echo
    check_ssh_keys
    echo
    test_cluster_connectivity

    generate_summary

    echo "=" | awk '{for(i=1;i<=60;i++) printf "="}; END{print ""}'
    log "Status check completed"
}

# Run main function
main "$@"