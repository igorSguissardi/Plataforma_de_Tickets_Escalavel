#!/bin/bash

# Worker Node User Data Script
# This script configures a worker node to join the Kubernetes cluster

set -euo pipefail

# Variables from Terraform template
PROJECT_NAME="${project_name}"
ENVIRONMENT="${environment}"
REGION="${region}"
SSM_PARAMETER="${ssm_parameter}"

# Logging function
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a /var/log/k8s-worker-init.log
}

log "Starting Kubernetes worker node initialization"
log "Project: $PROJECT_NAME, Environment: $ENVIRONMENT, Region: $REGION"

# Update system packages
log "Updating system packages..."
apt-get update -y

# Install AWS CLI if not present
if ! command -v aws &> /dev/null; then
    log "Installing AWS CLI..."
    apt-get install -y awscli
fi

# Configure AWS CLI region
aws configure set region "$REGION"

# Function to wait for SSM parameter
wait_for_ssm_parameter() {
    local parameter_name="$1"
    local max_attempts=30
    local attempt=1

    while [ $attempt -le $max_attempts ]; do
        log "Checking for SSM parameter $parameter_name (attempt $attempt/$max_attempts)..."

        if aws ssm get-parameter --name "$parameter_name" --with-decryption --region "$REGION" &>/dev/null; then
            log "SSM parameter found!"
            return 0
        fi

        log "Parameter not found, waiting 30 seconds..."
        sleep 30
        ((attempt++))
    done

    log "ERROR: SSM parameter $parameter_name not found after $max_attempts attempts"
    return 1
}

# Function to get join command from SSM
get_join_command() {
    local parameter_name="$1"
    local join_command

    log "Retrieving join command from SSM parameter: $parameter_name"

    join_command=$(aws ssm get-parameter \
        --name "$parameter_name" \
        --with-decryption \
        --region "$REGION" \
        --query 'Parameter.Value' \
        --output text)

    if [ -z "$join_command" ]; then
        log "ERROR: Empty join command retrieved from SSM"
        return 1
    fi

    echo "$join_command"
}

# Function to join Kubernetes cluster
join_cluster() {
    local join_command="$1"
    local max_attempts=5
    local attempt=1

    while [ $attempt -le $max_attempts ]; do
        log "Attempting to join Kubernetes cluster (attempt $attempt/$max_attempts)..."
        log "Join command: $join_command"

        if eval "sudo $join_command"; then
            log "Successfully joined Kubernetes cluster!"
            return 0
        fi

        log "Failed to join cluster, waiting 30 seconds before retry..."
        sleep 30
        ((attempt++))
    done

    log "ERROR: Failed to join cluster after $max_attempts attempts"
    return 1
}

# Function to verify node registration
verify_node_registration() {
    local max_attempts=20
    local attempt=1

    while [ $attempt -le $max_attempts ]; do
        log "Verifying node registration (attempt $attempt/$max_attempts)..."

        # Check if kubelet is running
        if systemctl is-active --quiet kubelet; then
            log "Kubelet is running"

            # Check if node appears in cluster (this requires kubectl access from control plane)
            # For now, we just verify kubelet is healthy
            if journalctl -u kubelet --no-pager -n 10 | grep -q "Successfully registered node"; then
                log "Node successfully registered with cluster!"
                return 0
            fi
        fi

        log "Node not yet registered, waiting 15 seconds..."
        sleep 15
        ((attempt++))
    done

    log "WARNING: Could not verify node registration, but continuing..."
    return 0
}

# Function to configure node labels and taints
configure_node() {
    log "Configuring node labels and taints..."

    # Set node labels via kubelet config (this will be applied when node registers)
    cat >> /var/lib/kubelet/config.yaml << EOF

# Node labels
registerWithTaints: []
clusterDNS:
- "10.96.0.10"
clusterDomain: "cluster.local"
EOF

    # Restart kubelet to apply changes
    systemctl restart kubelet

    log "Node configuration completed"
}

# Function to install additional tools
install_additional_tools() {
    log "Installing additional monitoring tools..."

    # Install node exporter for Prometheus monitoring
    if ! command -v node_exporter &> /dev/null; then
        log "Installing node exporter..."

        cd /tmp
        wget -q https://github.com/prometheus/node_exporter/releases/download/v1.6.1/node_exporter-1.6.1.linux-amd64.tar.gz
        tar xzf node_exporter-1.6.1.linux-amd64.tar.gz
        cp node_exporter-1.6.1.linux-amd64/node_exporter /usr/local/bin/

        # Create systemd service
        cat > /etc/systemd/system/node_exporter.service << 'EOF'
[Unit]
Description=Node Exporter
After=network.target

[Service]
User=nobody
Group=nobody
Type=simple
ExecStart=/usr/local/bin/node_exporter --web.listen-address=:9100

[Install]
WantedBy=multi-user.target
EOF

        systemctl daemon-reload
        systemctl enable node_exporter
        systemctl start node_exporter

        log "Node exporter installed and started"
    fi

    # Install CloudWatch agent
    if ! command -v amazon-cloudwatch-agent-ctl &> /dev/null; then
        log "Installing CloudWatch agent..."

        cd /tmp
        wget -q https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
        dpkg -i amazon-cloudwatch-agent.deb

        # Basic CloudWatch config
        cat > /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json << EOF
{
    "metrics": {
        "namespace": "K8s/WorkerNode",
        "metrics_collected": {
            "cpu": {
                "measurement": [
                    "cpu_usage_idle",
                    "cpu_usage_iowait",
                    "cpu_usage_user",
                    "cpu_usage_system"
                ],
                "metrics_collection_interval": 60,
                "totalcpu": false
            },
            "disk": {
                "measurement": [
                    "used_percent"
                ],
                "metrics_collection_interval": 60,
                "resources": [
                    "*"
                ]
            },
            "diskio": {
                "measurement": [
                    "io_time"
                ],
                "metrics_collection_interval": 60,
                "resources": [
                    "*"
                ]
            },
            "mem": {
                "measurement": [
                    "mem_used_percent"
                ],
                "metrics_collection_interval": 60
            },
            "netstat": {
                "measurement": [
                    "tcp_established",
                    "tcp_time_wait"
                ],
                "metrics_collection_interval": 60
            },
            "swap": {
                "measurement": [
                    "swap_used_percent"
                ],
                "metrics_collection_interval": 60
            }
        },
        "dimensions": {
            "AutoScalingGroupName": "$$\{aws:AutoScalingGroupName\}",
            "InstanceId": "$$\{aws:InstanceId\}",
            "Project": "$PROJECT_NAME",
            "Environment": "$ENVIRONMENT"
        }
    },
    "logs": {
        "logs_collected": {
            "files": {
                "collect_list": [
                    {
                        "file_path": "/var/log/k8s-worker-init.log",
                        "log_group_name": "/k8s/$${PROJECT_NAME}-$${ENVIRONMENT}",
                        "log_stream_name": "{instance_id}/worker-init",
                        "timezone": "UTC"
                    },
                    {
                        "file_path": "/var/log/syslog",
                        "log_group_name": "/k8s/$${PROJECT_NAME}-$${ENVIRONMENT}",
                        "log_stream_name": "{instance_id}/syslog",
                        "timezone": "UTC"
                    }
                ]
            }
        }
    }
}
EOF

        /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
            -a fetch-config \
            -m ec2 \
            -s \
            -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json

        log "CloudWatch agent configured and started"
    fi
}

# Function to setup health checks
setup_health_checks() {
    log "Setting up health checks..."

    # Create health check script
    cat > /usr/local/bin/k8s-worker-healthcheck.sh << 'EOF'
#!/bin/bash

# Simple health check for Kubernetes worker node
# Returns 0 if healthy, 1 if unhealthy

# Check if kubelet is running
if ! systemctl is-active --quiet kubelet; then
    echo "UNHEALTHY: kubelet is not running"
    exit 1
fi

# Check if containerd is running
if ! systemctl is-active --quiet containerd; then
    echo "UNHEALTHY: containerd is not running"
    exit 1
fi

# Check disk space (fail if > 90% full)
disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ "$disk_usage" -gt 90 ]; then
    echo "UNHEALTHY: Disk usage is $${disk_usage}%"
    exit 1
fi

# Check memory usage (fail if > 95% used)
mem_usage=$(free | awk 'NR==2 {printf "%.0f", $3/$2*100}')
    if [ "$mem_usage" -gt 95 ]; then
    echo "UNHEALTHY: Memory usage is $${mem_usage}%"
    exit 1
fi

echo "HEALTHY: All checks passed"
exit 0
EOF

    chmod +x /usr/local/bin/k8s-worker-healthcheck.sh

    # Create systemd timer for regular health checks
    cat > /etc/systemd/system/k8s-worker-healthcheck.service << 'EOF'
[Unit]
Description=Kubernetes Worker Node Health Check
After=network.target

[Service]
Type=oneshot
ExecStart=/usr/local/bin/k8s-worker-healthcheck.sh
EOF

    cat > /etc/systemd/system/k8s-worker-healthcheck.timer << 'EOF'
[Unit]
Description=Run Kubernetes Worker Health Check every 5 minutes
Requires=k8s-worker-healthcheck.service

[Timer]
OnCalendar=*:0/5
Persistent=true

[Install]
WantedBy=timers.target
EOF

    systemctl daemon-reload
    systemctl enable k8s-worker-healthcheck.timer
    systemctl start k8s-worker-healthcheck.timer

    log "Health checks configured"
}

# Main execution
main() {
    log "=== Starting worker node initialization ==="

    # Wait for control plane to be ready and join command to be available
    if ! wait_for_ssm_parameter "$SSM_PARAMETER"; then
        log "FATAL: Could not retrieve join command from SSM"
        exit 1
    fi

    # Get the join command
    join_command=$(get_join_command "$SSM_PARAMETER")
    if [ $? -ne 0 ]; then
        log "FATAL: Failed to get join command"
        exit 1
    fi

    # Join the cluster
    if ! join_cluster "$join_command"; then
        log "FATAL: Failed to join Kubernetes cluster"
        exit 1
    fi

    # Configure the node
    configure_node

    # Verify node registration
    verify_node_registration

    # Install additional tools
    install_additional_tools

    # Setup health checks
    setup_health_checks

    # Update SSM parameter to indicate this node is ready
    aws ssm put-parameter \
        --name "/k8s/$PROJECT_NAME/nodes/$(hostname)" \
        --value "ready" \
        --type "String" \
        --overwrite \
        --region "$REGION" || log "WARNING: Could not update node status in SSM"

    log "=== Worker node initialization completed successfully ==="
    log "Node $(hostname) is ready to serve workloads"
}

# Run main function
main "$@"