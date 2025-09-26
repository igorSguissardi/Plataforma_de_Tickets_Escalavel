#!/bin/bash
# 🔧 Fix NotReady Workers Script
# Automatically detects and fixes worker node issues

set -euo pipefail

echo "🔧 Kubernetes Worker Fix Script"
echo "================================"

# Get control plane IP
CONTROL_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=k8s-control-plane" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text 2>/dev/null)

if [ "$CONTROL_IP" = "None" ] || [ -z "$CONTROL_IP" ]; then
  echo "❌ No control plane found"
  exit 1
fi

echo "🎛️ Control plane: $CONTROL_IP"

# Function to check and fix workers
fix_workers() {
  echo ""
  echo "📊 Checking cluster status..."

  # Get current cluster state
  ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "kubectl get nodes" > /tmp/nodes.txt || {
    echo "❌ Cannot connect to control plane"
    return 1
  }

  echo "Current nodes:"
  cat /tmp/nodes.txt

  # Count NotReady nodes
  NOT_READY_COUNT=$(grep "NotReady" /tmp/nodes.txt | wc -l || echo "0")
  READY_WORKERS=$(grep -v "control-plane" /tmp/nodes.txt | grep "Ready" | wc -l || echo "0")

  echo ""
  echo "📈 Status: $READY_WORKERS Ready workers, $NOT_READY_COUNT NotReady nodes"

  if [ "$NOT_READY_COUNT" -gt 0 ]; then
    echo "🧹 Found $NOT_READY_COUNT NotReady nodes, cleaning up..."

    # Get NotReady node names
    NOT_READY_NODES=$(grep "NotReady" /tmp/nodes.txt | awk '{print $1}' | tr '\n' ' ')

    if [ ! -z "$NOT_READY_NODES" ]; then
      echo "🗑️ Removing NotReady nodes: $NOT_READY_NODES"
      ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "kubectl delete node $NOT_READY_NODES" || true
    fi
  fi

  # Check for running worker instances not in cluster
  echo ""
  echo "🔍 Checking for unjoined worker instances..."

  # Get running worker instances
  aws ec2 describe-instances \
    --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
    --query 'Reservations[].Instances[].[PrivateIpAddress,PublicIpAddress]' \
    --output text > /tmp/running_workers.txt

  # Get nodes in cluster
  ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "kubectl get nodes -o wide | grep -v control-plane" | awk '{print $6}' > /tmp/cluster_workers.txt 2>/dev/null || echo "" > /tmp/cluster_workers.txt

  # Find workers that need to join
  NEED_JOIN=""
  while read -r private_ip public_ip; do
    if [ ! -z "$private_ip" ] && ! grep -q "$private_ip" /tmp/cluster_workers.txt; then
      NEED_JOIN="$NEED_JOIN $public_ip"
      echo "🔗 Found worker that needs to join: $private_ip ($public_ip)"
    fi
  done < /tmp/running_workers.txt

  if [ ! -z "$NEED_JOIN" ]; then
    echo ""
    echo "🚀 Adding workers to cluster..."

    # Generate join command
    JOIN_CMD=$(ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "sudo kubeadm token create --print-join-command")
    echo "📝 Join command: $JOIN_CMD"

    # Join each worker
    for worker_ip in $NEED_JOIN; do
      echo "🔗 Joining worker: $worker_ip"
      ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$worker_ip "sudo $JOIN_CMD" || {
        echo "⚠️ Failed to join $worker_ip, will retry later"
      }
    done

    echo "⏳ Waiting for workers to be ready..."
    sleep 30
  fi

  # Final status
  echo ""
  echo "📊 Final cluster status:"
  ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "kubectl get nodes"

  # Check if we have enough ready workers
  FINAL_READY=$(ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "kubectl get nodes" | grep -v "control-plane" | grep "Ready" | wc -l || echo "0")

  if [ "$FINAL_READY" -ge 2 ]; then
    echo "✅ Cluster is healthy with $FINAL_READY ready workers"
    return 0
  else
    echo "⚠️ Cluster has only $FINAL_READY ready workers"
    return 1
  fi
}

# Install auto-rejoin script on new workers
install_rejoin_script() {
  echo ""
  echo "📦 Installing auto-rejoin script on workers..."

  # Get current join command
  JOIN_CMD=$(ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$CONTROL_IP "sudo kubeadm token create --print-join-command")

  # Get running worker IPs
  aws ec2 describe-instances \
    --filters "Name=tag:Name,Values=k8s-worker" "Name=instance-state-name,Values=running" \
    --query 'Reservations[].Instances[].PublicIpAddress' \
    --output text | tr '\t' '\n' | while read -r worker_ip; do

    if [ ! -z "$worker_ip" ] && [ "$worker_ip" != "None" ]; then
      echo "📦 Installing on worker: $worker_ip"

      # Create rejoin script
      ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$worker_ip "sudo tee /opt/k8s-rejoin.sh > /dev/null <<EOF
#!/bin/bash
set -euo pipefail

echo '🔄 Kubernetes Worker Auto-Rejoin Script'

JOIN_CMD='$JOIN_CMD'

# Check if kubelet config exists
if [ ! -f /var/lib/kubelet/config.yaml ]; then
  echo '⚠️ Kubelet config missing, rejoining cluster...'

  # Stop kubelet
  sudo systemctl stop kubelet || true

  # Clean up kubernetes files
  sudo rm -rf /var/lib/kubelet/pki
  sudo rm -f /etc/kubernetes/kubelet.conf
  sudo rm -f /etc/kubernetes/pki/ca.crt
  sudo rm -rf /etc/kubernetes/pki

  # Create kubernetes directory
  sudo mkdir -p /etc/kubernetes

  # Execute join command
  echo '🚀 Executing join command...'
  sudo \$JOIN_CMD

  echo '✅ Successfully rejoined cluster'
else
  echo '✅ Kubelet config exists, no action needed'
fi
EOF"

      # Make executable
      ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$worker_ip "sudo chmod +x /opt/k8s-rejoin.sh"

      # Create systemd service
      ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$worker_ip "sudo tee /etc/systemd/system/k8s-rejoin.service > /dev/null <<EOF
[Unit]
Description=Kubernetes Worker Auto-Rejoin
After=network-online.target containerd.service
Wants=network-online.target
Before=kubelet.service

[Service]
Type=oneshot
ExecStart=/opt/k8s-rejoin.sh
RemainAfterExit=true
User=root

[Install]
WantedBy=multi-user.target
EOF"

      # Enable service
      ssh -o StrictHostKeyChecking=no -i ~/.ssh/k8s-key.pem ubuntu@$worker_ip "sudo systemctl enable k8s-rejoin.service && sudo systemctl daemon-reload"

      echo "✅ Auto-rejoin script installed on $worker_ip"
    fi
  done
}

# Main execution
echo "🔧 Running worker fix..."
if fix_workers; then
  echo ""
  echo "📦 Installing auto-rejoin scripts for future resilience..."
  install_rejoin_script
  echo ""
  echo "🎉 Worker fix completed successfully!"
  echo "💡 Workers now have auto-rejoin capability for future reboots"
else
  echo "⚠️ Some issues remain, but basic fixes applied"
  exit 1
fi