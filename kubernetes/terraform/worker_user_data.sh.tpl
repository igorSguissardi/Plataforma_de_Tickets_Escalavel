#!/bin/bash
set -eux

# Log to user-data.log
exec > >(tee /var/log/user-data.log|logger -t user-data -s 2>/dev/console) 2>&1

echo "Starting Kubernetes worker node setup..."

# Ensure kubelet is enabled and started
systemctl enable kubelet
systemctl start kubelet

# Wait for AWS CLI and SSM agent to be available
for i in $(seq 1 30); do
  if command -v aws >/dev/null 2>&1; then
    echo "AWS CLI is available"
    break
  fi
  echo "Waiting for AWS CLI... attempt $i"
  sleep 2
done

# Wait for SSM agent to be ready
sleep 30

# Fetch join command from SSM Parameter Store
JOIN_CMD=""
echo "Fetching join command from SSM parameter: ${kube_join_ssm_parameter}"

for i in $(seq 1 20); do
  JOIN_CMD=$(aws ssm get-parameter --region $(curl -s http://169.254.169.254/latest/meta-data/placement/region) --name "${kube_join_ssm_parameter}" --with-decryption --query "Parameter.Value" --output text 2>/dev/null || true)

  if [[ -n "$JOIN_CMD" && "$JOIN_CMD" != "None" ]]; then
    echo "Found join command in SSM"
    break
  fi

  echo "No join command found in SSM, retrying in 10 seconds... attempt $i"
  sleep 10
done

if [[ -n "$JOIN_CMD" && "$JOIN_CMD" != "None" ]]; then
  echo "Executing kubeadm join command..."
  eval "$JOIN_CMD"

  if [ $? -eq 0 ]; then
    echo "Successfully joined Kubernetes cluster"
  else
    echo "Failed to join Kubernetes cluster"
  fi
else
  echo "No join command found in SSM parameter ${kube_join_ssm_parameter}"
  echo "Worker node will remain unjoined to cluster"
fi

echo "Worker node setup completed"