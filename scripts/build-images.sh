#!/bin/bash

# Container Images Build Script - Phase 3
# This script builds optimized container images for all microservices

set -euo pipefail

# Configuration
PROJECT_NAME="ticketing-platform"
REGISTRY_PREFIX="${REGISTRY_PREFIX:-local}"
BUILD_TYPE="${BUILD_TYPE:-optimized}"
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
Container Images Build Script

USAGE:
    ./build-images.sh [OPTIONS]

OPTIONS:
    --registry PREFIX       Container registry prefix - default: local
    --build-type TYPE       Build type (original|optimized) - default: optimized
    --service NAME          Build specific service only
    --push                  Push images to registry after build
    --parallel              Build images in parallel
    --help                  Show this help

EXAMPLES:
    # Build all optimized images
    ./build-images.sh

    # Build for specific registry
    ./build-images.sh --registry your-registry.com

    # Build specific service
    ./build-images.sh --service auth

    # Build and push to registry
    ./build-images.sh --registry your-registry.com --push

    # Build in parallel (faster)
    ./build-images.sh --parallel
EOF
}

# Parse arguments
SPECIFIC_SERVICE=""
PUSH_IMAGES=false
PARALLEL_BUILD=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --registry)
            REGISTRY_PREFIX="$2"
            shift 2
            ;;
        --build-type)
            BUILD_TYPE="$2"
            shift 2
            ;;
        --service)
            SPECIFIC_SERVICE="$2"
            shift 2
            ;;
        --push)
            PUSH_IMAGES=true
            shift
            ;;
        --parallel)
            PARALLEL_BUILD=true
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

# Check Docker
check_docker() {
    if ! command -v docker &> /dev/null; then
        error "Docker not found. Please install Docker."
        exit 1
    fi

    if ! docker info &> /dev/null; then
        error "Docker daemon is not running."
        exit 1
    fi
}

# Build single service image
build_service_image() {
    local service=$1
    local dockerfile_suffix=""

    if [[ "$BUILD_TYPE" == "optimized" ]]; then
        dockerfile_suffix=".optimized"
    fi

    local dockerfile="Dockerfile$dockerfile_suffix"
    local service_dir="$PROJECT_ROOT/apps/backend/$service"
    local image_tag="$REGISTRY_PREFIX/${service}-service:latest"

    if [[ ! -d "$service_dir" ]]; then
        warn "Service directory not found: $service_dir"
        return 1
    fi

    cd "$service_dir"

    # Check if Dockerfile exists
    if [[ ! -f "$dockerfile" ]]; then
        if [[ "$BUILD_TYPE" == "optimized" && -f "Dockerfile" ]]; then
            warn "Optimized Dockerfile not found for $service, using original"
            dockerfile="Dockerfile"
        else
            error "Dockerfile not found: $service_dir/$dockerfile"
            return 1
        fi
    fi

    step "Building $service service image..."
    info "Service: $service"
    info "Dockerfile: $dockerfile"
    info "Image: $image_tag"
    info "Context: $(pwd)"

    # Build image
    if docker build -f "$dockerfile" -t "$image_tag" .; then
        log "✅ Built $image_tag successfully"

        # Get image size
        local size=$(docker images "$image_tag" --format "table {{.Size}}" | tail -n +2)
        info "Image size: $size"

        # Tag with build timestamp
        local timestamp=$(date +%Y%m%d-%H%M%S)
        docker tag "$image_tag" "$REGISTRY_PREFIX/${service}-service:$timestamp"
        info "Tagged: $REGISTRY_PREFIX/${service}-service:$timestamp"

        # Push if requested
        if [[ "$PUSH_IMAGES" == "true" ]]; then
            step "Pushing $service image to registry..."
            docker push "$image_tag"
            docker push "$REGISTRY_PREFIX/${service}-service:$timestamp"
            log "✅ Pushed $service image to registry"
        fi

        return 0
    else
        error "Failed to build $service service image"
        return 1
    fi

    cd - > /dev/null
}

# Build all services in parallel
build_services_parallel() {
    local services=("$@")
    local pids=()
    local failed_services=()

    for service in "${services[@]}"; do
        {
            if ! build_service_image "$service"; then
                echo "$service" >> /tmp/failed_services.txt
            fi
        } &
        pids+=($!)
    done

    # Wait for all builds to complete
    for pid in "${pids[@]}"; do
        wait $pid
    done

    # Check for failures
    if [[ -f /tmp/failed_services.txt ]]; then
        failed_services=($(cat /tmp/failed_services.txt))
        rm -f /tmp/failed_services.txt

        if [[ ${#failed_services[@]} -gt 0 ]]; then
            error "Failed to build services: ${failed_services[*]}"
            return 1
        fi
    fi

    return 0
}

# Build all services sequentially
build_services_sequential() {
    local services=("$@")
    local failed_services=()

    for service in "${services[@]}"; do
        if ! build_service_image "$service"; then
            failed_services+=("$service")
        fi
    done

    if [[ ${#failed_services[@]} -gt 0 ]]; then
        error "Failed to build services: ${failed_services[*]}"
        return 1
    fi

    return 0
}

# Get service list
get_services() {
    if [[ -n "$SPECIFIC_SERVICE" ]]; then
        echo "$SPECIFIC_SERVICE"
    else
        # Automatically detect services from backend directory
        # Filter out directories that are not actual services
        find "$PROJECT_ROOT/apps/backend" -maxdepth 1 -type d ! -name backend -exec basename {} \; | \
        grep -v "^\.$" | \
        grep -v "^db$" | \
        sort
    fi
}

# Main build function
main() {
    step "🐳 CONTAINER IMAGES BUILD - PHASE 3"
    echo "======================================"
    info "Registry: $REGISTRY_PREFIX"
    info "Build Type: $BUILD_TYPE"
    info "Push Images: $PUSH_IMAGES"
    info "Parallel Build: $PARALLEL_BUILD"
    echo "======================================"
    echo

    check_docker

    # Get services to build
    local services
    mapfile -t services < <(get_services)

    if [[ ${#services[@]} -eq 0 ]]; then
        error "No services found to build"
        exit 1
    fi

    info "Services to build: ${services[*]}"
    echo

    # Build images
    if [[ "$PARALLEL_BUILD" == "true" ]]; then
        log "Building images in parallel..."
        build_services_parallel "${services[@]}"
    else
        log "Building images sequentially..."
        build_services_sequential "${services[@]}"
    fi

    # Summary
    step "BUILD SUMMARY"
    echo "--------------"

    for service in "${services[@]}"; do
        local image_tag="$REGISTRY_PREFIX/${service}-service:latest"
        if docker images "$image_tag" --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}" | grep -q "$image_tag"; then
            local size=$(docker images "$image_tag" --format "{{.Size}}")
            local created=$(docker images "$image_tag" --format "{{.CreatedSince}}")
            info "✅ $service-service:latest - Size: $size - Created: $created"
        else
            warn "❌ $service-service:latest - Build failed"
        fi
    done

    echo
    log "🎉 Container images build completed!"

    if [[ "$PUSH_IMAGES" == "false" ]]; then
        echo
        warn "Images built locally. To push to registry, use --push flag"
        info "Example: ./build-images.sh --registry your-registry.com --push"
    fi

    echo
    info "Next steps:"
    info "1. Update Kubernetes manifests with correct image URLs"
    info "2. Deploy microservices: ./scripts/deploy-all.sh --skip-infrastructure"
    info "3. Check deployment: ./k8s-status.sh"
}

# Error handling
trap 'error "Build failed on line $LINENO"' ERR

# Run main function
main "$@"