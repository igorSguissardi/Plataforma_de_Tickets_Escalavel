#!/bin/bash
# Simplified Worker Node Setup Script (without IAM dependencies)

set -euo pipefail

# Variables
PROJECT_NAME="${project_name}"
REGION="${region}"
CONTROL_PLANE_IP="${control_plane_ip}"
HOSTNAME="k8s-worker-$(curl -s http://169.254.169.254/latest/meta-data/instance-id)"

# Update and set hostname
hostnamectl set-hostname $HOSTNAME
echo "127.0.0.1 $HOSTNAME" >> /etc/hosts

# Wait for cloud-init to complete
while [ ! -f /var/lib/cloud/instance/boot-finished ]; do
    sleep 5
done

# Function to get join command from control plane
get_join_command() {
    local max_retries=30
    local retry_count=0

    while [ $retry_count -lt $max_retries ]; do
        echo "Attempting to get join command from control plane (attempt $((retry_count + 1))/$max_retries)..."

        # Try to get join command via SSH (requires key-based auth)
        if ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 ubuntu@$CONTROL_PLANE_IP 'cat /tmp/k8s-join-command' > /tmp/join-command 2>/dev/null; then
            if [ -s /tmp/join-command ]; then
                echo "Successfully retrieved join command"
                return 0
            fi
        fi

        retry_count=$((retry_count + 1))
        sleep 30
    done

    echo "Failed to retrieve join command after $max_retries attempts"
    return 1
}

# Wait for control plane to be ready and get join command
echo "Waiting for control plane to be ready..."
sleep 120  # Give control plane time to initialize

if get_join_command; then
    echo "Joining cluster..."
    chmod +x /tmp/join-command
    bash /tmp/join-command

    echo "Worker node joined cluster successfully!"
else
    echo "Failed to join cluster - could not retrieve join command"
    exit 1
fi

echo "Worker node setup completed!"