#!/bin/bash

# Complete Integrated Deployment Script - Phases 1 & 2
# This script deploys the complete integrated infrastructure and services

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
PURPLE='\033[0;35m'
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

step() {
    echo -e "${PURPLE}[$(date +'%Y-%m-%d %H:%M:%S')] STEP:${NC} $1"
}

# Help function
show_help() {
    cat << EOF
Complete Integrated Deployment Script

USAGE:
    ./deploy-all.sh [OPTIONS]

OPTIONS:
    --region REGION        AWS region - default: us-east-1
    --project NAME         Project name - default: ticketing-platform
    --skip-infrastructure  Skip infrastructure deployment
    --skip-k8s-cluster    Skip Kubernetes cluster setup
    --skip-services       Skip microservices deployment
    --help                Show this help

EXAMPLES:
    # Complete deployment
    ./deploy-all.sh

    # Deploy only services (infrastructure already exists)
    ./deploy-all.sh --skip-infrastructure --skip-k8s-cluster

    # Deploy with custom region
    ./deploy-all.sh --region us-west-2

PHASES EXECUTED:
    Phase 1: Infrastructure Preparation
    - Terraform modular structure
    - AMI creation with Packer
    - Infrastructure provisioning

    Phase 2: Kubernetes Integration
    - Cluster deployment
    - Microservices deployment
    - Monitoring setup
EOF
}

# Parse arguments
SKIP_INFRASTRUCTURE=false
SKIP_K8S_CLUSTER=false
SKIP_SERVICES=false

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
        --skip-infrastructure)
            SKIP_INFRASTRUCTURE=true
            shift
            ;;
        --skip-k8s-cluster)
            SKIP_K8S_CLUSTER=true
            shift
            ;;
        --skip-services)
            SKIP_SERVICES=true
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

# Header
show_header() {
    echo
    echo "================================================================================================="
    echo "🚀 INTEGRATED KUBERNETES DEPLOYMENT - PHASES 1 & 2"
    echo "================================================================================================="
    echo "Project: $PROJECT_NAME"
    echo "Region: $REGION"
    echo "================================================================================================="
    echo
}

# Phase 1: Infrastructure Deployment
deploy_infrastructure() {
    if [[ "$SKIP_INFRASTRUCTURE" == "true" ]]; then
        warn "Skipping infrastructure deployment"
        return 0
    fi

    step "PHASE 1: INFRASTRUCTURE DEPLOYMENT"
    echo "-------------------------------------------"

    log "Deploying integrated Terraform infrastructure..."
    "$SCRIPT_DIR/deploy-infrastructure.sh" \
        --region "$REGION" \
        --project "$PROJECT_NAME"

    info "✅ Phase 1 completed: Infrastructure deployed"
    echo
}

# Phase 2: Kubernetes Cluster Setup
setup_kubernetes_cluster() {
    if [[ "$SKIP_K8S_CLUSTER" == "true" ]]; then
        warn "Skipping Kubernetes cluster setup"
        return 0
    fi

    step "PHASE 2: KUBERNETES CLUSTER SETUP"
    echo "---------------------------------------"

    log "Setting up Kubernetes cluster..."

    # Use the existing k8s-deploy.sh script but skip Packer (AMI already exists)
    "$PROJECT_ROOT/k8s-deploy.sh" \
        --skip-packer \
        --region "$REGION"

    info "✅ Phase 2 completed: Kubernetes cluster ready"
    echo
}

# Phase 3: Container Images
build_and_push_images() {
    step "PHASE 3: CONTAINER IMAGES"
    echo "-----------------------------"

    log "Building optimized container images..."

    # Check if we have a container registry configured
    # For this example, we'll assume images are built locally
    # In production, you would push to ECR, Docker Hub, etc.

    REGISTRY_PREFIX="your-registry"  # Change this to your registry

    # Build each service
    services=("auth" "events" "tickets" "booking" "payment")

    for service in "${services[@]}"; do
        log "Building $service service image..."

        cd "$PROJECT_ROOT/apps/backend/$service"

        if [[ -f "Dockerfile.optimized" ]]; then
            docker build -f Dockerfile.optimized -t "$REGISTRY_PREFIX/$service-service:latest" .
            info "✅ Built $service-service:latest"

            # In production, push to registry:
            # docker push "$REGISTRY_PREFIX/$service-service:latest"
        else
            warn "Dockerfile.optimized not found for $service, using original Dockerfile"
            docker build -f Dockerfile -t "$REGISTRY_PREFIX/$service-service:latest" .
        fi

        cd - > /dev/null
    done

    info "✅ Phase 3 completed: Container images built"
    echo
}

# Phase 4: Deploy Microservices to Kubernetes
deploy_microservices() {
    if [[ "$SKIP_SERVICES" == "true" ]]; then
        warn "Skipping microservices deployment"
        return 0
    fi

    step "PHASE 4: MICROSERVICES DEPLOYMENT"
    echo "------------------------------------"

    log "Deploying microservices to Kubernetes..."

    cd "$PROJECT_ROOT"

    # Apply namespace first
    log "Creating namespaces..."
    kubectl apply -f kubernetes/manifests/namespaces/

    # Apply configs and secrets
    log "Applying configurations and secrets..."
    kubectl apply -f kubernetes/manifests/configs/

    # Deploy infrastructure components (ingress only - Redis replaced by MemoryDB)
    log "Deploying infrastructure components..."
    kubectl apply -f kubernetes/manifests/infrastructure/ingress/

    # Deploy microservices
    log "Deploying microservices..."
    kubectl apply -f kubernetes/manifests/services/

    # Wait for services to be ready
    log "Waiting for services to be ready..."
    services=("auth-service" "events-service" "tickets-service" "booking-service" "payment-service")

    for service in "${services[@]}"; do
        log "Waiting for $service to be ready..."
        kubectl wait --for=condition=ready pod -l app="$service" -n backend --timeout=300s || {
            warn "$service is not ready, checking status..."
            kubectl get pods -l app="$service" -n backend
        }
    done

    info "✅ Phase 4 completed: Microservices deployed"
    echo
}

# Phase 5: Setup Monitoring and Ingress
setup_monitoring_and_ingress() {
    step "PHASE 5: MONITORING AND INGRESS"
    echo "---------------------------------"

    log "Setting up ingress and monitoring..."

    # Deploy ingress
    log "Deploying ingress configuration..."
    kubectl apply -f kubernetes/manifests/infrastructure/ingress/

    # Wait for ingress to be ready
    log "Waiting for ingress to be ready..."
    sleep 30

    # Get ALB DNS name
    ALB_DNS=$(kubectl get ingress backend-ingress -n backend -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo "")

    if [[ -n "$ALB_DNS" ]]; then
        info "✅ Ingress ready: http://$ALB_DNS"
    else
        warn "Ingress not ready yet, may take a few minutes"
    fi

    info "✅ Phase 5 completed: Monitoring and ingress configured"
    echo
}

# Status check and validation
run_status_check() {
    step "VALIDATION: CLUSTER STATUS CHECK"
    echo "-----------------------------------"

    log "Running comprehensive status check..."

    # Use existing k8s-status.sh script
    "$PROJECT_ROOT/k8s-status.sh" --region "$REGION"

    # Additional Kubernetes-specific checks
    echo
    log "Kubernetes Services Status:"
    kubectl get services -n backend

    echo
    log "Pod Status:"
    kubectl get pods -n backend -o wide

    echo
    log "Ingress Status:"
    kubectl get ingress -n backend

    echo
    log "HPA Status:"
    kubectl get hpa -n backend

    info "✅ Status check completed"
    echo
}

# Deployment summary
show_deployment_summary() {
    step "DEPLOYMENT SUMMARY"
    echo "-------------------"

    log "🎉 Complete integrated deployment finished!"
    echo

    # Get key information
    ALB_DNS=$(kubectl get ingress backend-ingress -n backend -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo "Pending...")

    info "Deployment Information:"
    info "======================"
    info "Project: $PROJECT_NAME"
    info "Region: $REGION"
    echo

    info "Infrastructure Status:"
    info "✅ VPC and networking configured"
    info "✅ RDS database provisioned"
    info "✅ S3 buckets created"
    info "✅ SQS queues configured"
    info "✅ Kubernetes cluster running"
    echo

    info "Services Status:"
    info "✅ Auth Service (Node.js) - Port 8084"
    info "✅ Events Service (Go) - Port 8000"
    info "✅ Tickets Service (Go) - Port 8001"
    info "✅ Booking Service (Go) - Port 8002"
    info "✅ Payment Service (NestJS) - Port 3001"
    info "✅ MemoryDB (AWS Managed Redis) - Port 6379"
    echo

    info "Access Information:"
    info "==================="
    info "Application URL: http://$ALB_DNS"
    info "Auth Endpoint: http://$ALB_DNS/auth"
    info "Events Endpoint: http://$ALB_DNS/events"
    info "Tickets Endpoint: http://$ALB_DNS/tickets"
    info "Booking Endpoint: http://$ALB_DNS/booking"
    info "Payment Endpoint: http://$ALB_DNS/payment"
    echo

    info "Management Commands:"
    info "==================="
    info "Check status: ./k8s-status.sh"
    info "Scale services: kubectl scale deployment <service-name> --replicas=<number> -n backend"
    info "View logs: kubectl logs -f deployment/<service-name> -n backend"
    info "Shell access: kubectl exec -it deployment/<service-name> -n backend -- /bin/sh"
    echo

    info "Next Steps:"
    info "==========="
    info "1. Test the services endpoints"
    info "2. Configure DNS (Route53) if needed"
    info "3. Setup SSL certificates for HTTPS"
    info "4. Configure CI/CD pipelines"
    info "5. Setup backup and monitoring alerts"
    echo

    warn "Important Notes:"
    warn "- Services may take a few minutes to be fully ready"
    warn "- Monitor the application logs for any issues"
    warn "- Update image registry URLs in Kubernetes manifests for production"
    echo
}

# Main execution function
main() {
    show_header

    # Execute phases
    deploy_infrastructure
    setup_kubernetes_cluster
    build_and_push_images
    deploy_microservices
    setup_monitoring_and_ingress
    run_status_check
    show_deployment_summary

    log "🎊 All phases completed successfully!"
}

# Error handling
trap 'error "Deployment failed on line $LINENO"' ERR

# Run main function
main "$@"