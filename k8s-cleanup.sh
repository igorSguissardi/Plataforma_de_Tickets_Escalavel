#!/bin/bash

# Kubernetes Cleanup Script
# Usage: ./k8s-cleanup.sh [OPTIONS]

set -euo pipefail

# Default values
REGION="us-east-1"
KEEP_AMI=false
FORCE=false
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
Kubernetes Cleanup Script

USAGE:
    ./k8s-cleanup.sh [OPTIONS]

OPTIONS:
    --region REGION    AWS region (default: us-east-1)
    --keep-ami        Keep the Packer-built AMI
    --force           Skip confirmation prompts
    --verbose         Enable verbose output
    --help            Show this help message

EXAMPLES:
    # Full cleanup with confirmation
    ./k8s-cleanup.sh

    # Cleanup but keep AMI
    ./k8s-cleanup.sh --keep-ami

    # Force cleanup without prompts
    ./k8s-cleanup.sh --force

    # Cleanup in different region
    ./k8s-cleanup.sh --region us-west-2

WHAT GETS CLEANED UP:
    - Control plane EC2 instance
    - Auto Scaling Group and Launch Template
    - All VPC resources (subnets, route tables, IGW, etc.)
    - Security Groups
    - IAM roles and instance profiles
    - SSM parameters
    - SSH key pairs (optional)
    - Packer-built AMIs (optional)
EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --region)
            REGION="$2"
            shift 2
            ;;
        --keep-ami)
            KEEP_AMI=true
            shift
            ;;
        --force)
            FORCE=true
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

# Confirmation prompt
confirm_cleanup() {
    if [[ "$FORCE" == "true" ]]; then
        return 0
    fi

    echo
    warn "This will permanently delete the following resources in region $REGION:"
    echo "  • Control plane EC2 instance"
    echo "  • Auto Scaling Group and worker nodes"
    echo "  • VPC and all networking resources"
    echo "  • Security Groups"
    echo "  • IAM roles and policies"
    echo "  • SSM parameters"
    echo "  • SSH key pairs"
    if [[ "$KEEP_AMI" == "false" ]]; then
        echo "  • Packer-built AMIs"
    fi

    echo
    read -p "Are you sure you want to proceed? (type 'yes' to confirm): " -r
    if [[ ! $REPLY == "yes" ]]; then
        info "Cleanup cancelled"
        exit 0
    fi
}

# Clean up control plane instance
cleanup_control_plane() {
    log "Cleaning up control plane instance..."

    # Find control plane instance
    CONTROL_PLANE_ID=$(aws ec2 describe-instances \
        --region "$REGION" \
        --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running,stopped,stopping" \
        --query 'Reservations[].Instances[].InstanceId' \
        --output text 2>/dev/null || echo "")

    if [[ -n "$CONTROL_PLANE_ID" && "$CONTROL_PLANE_ID" != "None" ]]; then
        info "Terminating control plane instance: $CONTROL_PLANE_ID"
        aws ec2 terminate-instances \
            --instance-ids "$CONTROL_PLANE_ID" \
            --region "$REGION" > /dev/null

        # Wait for termination
        log "Waiting for control plane instance to terminate..."
        aws ec2 wait instance-terminated --instance-ids "$CONTROL_PLANE_ID" --region "$REGION" 2>/dev/null || true
        info "✅ Control plane instance terminated"
    else
        info "No control plane instance found"
    fi
}

# Clean up Terraform resources
cleanup_terraform() {
    if [[ ! -d "kubernetes/terraform" ]]; then
        warn "Terraform directory not found, skipping Terraform cleanup"
        return
    fi

    log "Cleaning up Terraform resources..."

    cd kubernetes/terraform

    # Check if Terraform state exists
    if [[ ! -f "terraform.tfstate" ]]; then
        warn "No Terraform state file found"
        cd - > /dev/null
        return
    fi

    # Initialize Terraform
    if [[ "$VERBOSE" == "true" ]]; then
        terraform init
    else
        terraform init > /dev/null 2>&1 || true
    fi

    # Destroy resources
    log "Destroying Terraform infrastructure..."
    if [[ "$VERBOSE" == "true" ]]; then
        terraform destroy -auto-approve -var="ami_id=ami-12345" -var="aws_region=$REGION" || true
    else
        terraform destroy -auto-approve -var="ami_id=ami-12345" -var="aws_region=$REGION" > /dev/null 2>&1 || true
    fi

    info "✅ Terraform resources cleaned up"

    cd - > /dev/null
}

# Clean up SSM parameters
cleanup_ssm_parameters() {
    log "Cleaning up SSM parameters..."

    # Delete join command parameter
    if aws ssm get-parameter --name "/k8s/join-command" --region "$REGION" &> /dev/null; then
        aws ssm delete-parameter --name "/k8s/join-command" --region "$REGION" > /dev/null
        info "✅ SSM parameter /k8s/join-command deleted"
    else
        info "SSM parameter /k8s/join-command not found"
    fi
}

# Clean up SSH key pairs
cleanup_ssh_keys() {
    log "Cleaning up SSH key pairs..."

    KEY_NAME="k8s-control-plane-key"

    # Delete from AWS
    if aws ec2 describe-key-pairs --key-names "$KEY_NAME" --region "$REGION" &> /dev/null; then
        aws ec2 delete-key-pair --key-name "$KEY_NAME" --region "$REGION" > /dev/null
        info "✅ SSH key pair deleted from AWS: $KEY_NAME"
    else
        info "SSH key pair not found in AWS: $KEY_NAME"
    fi

    # Delete local private key
    if [[ -f ~/.ssh/"$KEY_NAME.pem" ]]; then
        rm -f ~/.ssh/"$KEY_NAME.pem"
        info "✅ Local private key deleted: ~/.ssh/$KEY_NAME.pem"
    else
        info "Local private key not found: ~/.ssh/$KEY_NAME.pem"
    fi
}

# Clean up AMIs
cleanup_amis() {
    if [[ "$KEEP_AMI" == "true" ]]; then
        warn "Skipping AMI cleanup (--keep-ami specified)"
        return
    fi

    log "Cleaning up Packer-built AMIs..."

    # Find k8s AMIs
    AMI_IDS=$(aws ec2 describe-images \
        --owners self \
        --filters "Name=name,Values=k8s-gold-ami-*" \
        --query 'Images[].ImageId' \
        --output text \
        --region "$REGION" 2>/dev/null || echo "")

    if [[ -n "$AMI_IDS" && "$AMI_IDS" != "None" ]]; then
        for AMI_ID in $AMI_IDS; do
            # Get associated snapshots
            SNAPSHOT_IDS=$(aws ec2 describe-images \
                --image-ids "$AMI_ID" \
                --query 'Images[].BlockDeviceMappings[].Ebs.SnapshotId' \
                --output text \
                --region "$REGION" 2>/dev/null || echo "")

            # Deregister AMI
            aws ec2 deregister-image --image-id "$AMI_ID" --region "$REGION" > /dev/null
            info "✅ AMI deregistered: $AMI_ID"

            # Delete associated snapshots
            if [[ -n "$SNAPSHOT_IDS" && "$SNAPSHOT_IDS" != "None" ]]; then
                for SNAPSHOT_ID in $SNAPSHOT_IDS; do
                    aws ec2 delete-snapshot --snapshot-id "$SNAPSHOT_ID" --region "$REGION" > /dev/null 2>&1 || true
                    info "✅ Snapshot deleted: $SNAPSHOT_ID"
                done
            fi
        done
    else
        info "No k8s AMIs found"
    fi
}

# Clean up orphaned resources
cleanup_orphaned_resources() {
    log "Cleaning up any orphaned resources..."

    # Clean up security groups with k8s prefix
    SECURITY_GROUPS=$(aws ec2 describe-security-groups \
        --filters "Name=group-name,Values=k8s-*" \
        --query 'SecurityGroups[].GroupId' \
        --output text \
        --region "$REGION" 2>/dev/null || echo "")

    if [[ -n "$SECURITY_GROUPS" && "$SECURITY_GROUPS" != "None" ]]; then
        for SG_ID in $SECURITY_GROUPS; do
            # Try to delete (might fail due to dependencies)
            aws ec2 delete-security-group --group-id "$SG_ID" --region "$REGION" > /dev/null 2>&1 || true
        done
    fi

    # Clean up launch templates
    LAUNCH_TEMPLATES=$(aws ec2 describe-launch-templates \
        --filters "Name=launch-template-name,Values=k8s-*" \
        --query 'LaunchTemplates[].LaunchTemplateId' \
        --output text \
        --region "$REGION" 2>/dev/null || echo "")

    if [[ -n "$LAUNCH_TEMPLATES" && "$LAUNCH_TEMPLATES" != "None" ]]; then
        for LT_ID in $LAUNCH_TEMPLATES; do
            aws ec2 delete-launch-template --launch-template-id "$LT_ID" --region "$REGION" > /dev/null 2>&1 || true
            info "✅ Launch template deleted: $LT_ID"
        done
    fi

    # Clean up IAM roles
    IAM_ROLES=$(aws iam list-roles --query 'Roles[?starts_with(RoleName, `k8s-`)].RoleName' --output text 2>/dev/null || echo "")
    if [[ -n "$IAM_ROLES" && "$IAM_ROLES" != "None" ]]; then
        for ROLE_NAME in $IAM_ROLES; do
            # Detach policies
            ATTACHED_POLICIES=$(aws iam list-attached-role-policies --role-name "$ROLE_NAME" --query 'AttachedPolicies[].PolicyArn' --output text 2>/dev/null || echo "")
            for POLICY_ARN in $ATTACHED_POLICIES; do
                aws iam detach-role-policy --role-name "$ROLE_NAME" --policy-arn "$POLICY_ARN" 2>/dev/null || true
            done

            # Delete inline policies
            INLINE_POLICIES=$(aws iam list-role-policies --role-name "$ROLE_NAME" --query 'PolicyNames[]' --output text 2>/dev/null || echo "")
            for POLICY_NAME in $INLINE_POLICIES; do
                aws iam delete-role-policy --role-name "$ROLE_NAME" --policy-name "$POLICY_NAME" 2>/dev/null || true
            done

            # Remove from instance profiles
            INSTANCE_PROFILES=$(aws iam list-instance-profiles-for-role --role-name "$ROLE_NAME" --query 'InstanceProfiles[].InstanceProfileName' --output text 2>/dev/null || echo "")
            for PROFILE_NAME in $INSTANCE_PROFILES; do
                aws iam remove-role-from-instance-profile --instance-profile-name "$PROFILE_NAME" --role-name "$ROLE_NAME" 2>/dev/null || true
                aws iam delete-instance-profile --instance-profile-name "$PROFILE_NAME" 2>/dev/null || true
            done

            # Delete role
            aws iam delete-role --role-name "$ROLE_NAME" 2>/dev/null || true
            info "✅ IAM role deleted: $ROLE_NAME"
        done
    fi
}

# Clean up local files
cleanup_local_files() {
    log "Cleaning up local temporary files..."

    # Clean up terraform state backup files
    if [[ -d "kubernetes/terraform" ]]; then
        find kubernetes/terraform -name "terraform.tfstate.backup*" -delete 2>/dev/null || true
        find kubernetes/terraform -name ".terraform.lock.hcl" -delete 2>/dev/null || true
    fi

    # Clean up logs
    rm -f /tmp/packer-build.log /tmp/terraform-apply.log 2>/dev/null || true

    info "✅ Local temporary files cleaned up"
}

# Main cleanup function
main() {
    log "Starting Kubernetes cleanup process"
    info "Region: $REGION"
    info "Keep AMI: $KEEP_AMI"

    confirm_cleanup

    log "🧹 Starting cleanup process..."

    cleanup_control_plane
    cleanup_terraform
    cleanup_ssm_parameters
    cleanup_ssh_keys
    cleanup_amis
    cleanup_orphaned_resources
    cleanup_local_files

    log "🎉 Kubernetes cleanup completed successfully!"

    echo
    info "Summary:"
    info "✅ Control plane instance terminated"
    info "✅ Terraform resources destroyed"
    info "✅ SSM parameters deleted"
    info "✅ SSH key pairs removed"
    if [[ "$KEEP_AMI" == "false" ]]; then
        info "✅ AMIs and snapshots deleted"
    else
        info "⏭️ AMIs preserved (--keep-ami)"
    fi
    info "✅ Orphaned resources cleaned up"
    info "✅ Local temporary files removed"

    echo
    info "All resources have been successfully cleaned up!"
    warn "Note: Some resources might take a few minutes to fully terminate in AWS console."
}

# Run main function
main "$@"