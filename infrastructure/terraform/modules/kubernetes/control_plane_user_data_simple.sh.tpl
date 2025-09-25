#!/bin/bash
# Simplified Control Plane Setup Script (without IAM dependencies)

set -euo pipefail

# Variables
PROJECT_NAME="${project_name}"
REGION="${region}"
HOSTNAME="k8s-control-plane"

# Update and set hostname
hostnamectl set-hostname $HOSTNAME
echo "127.0.0.1 $HOSTNAME" >> /etc/hosts

# Wait for cloud-init to complete
while [ ! -f /var/lib/cloud/instance/boot-finished ]; do
    sleep 5
done

# Initialize Kubernetes Control Plane
cat > /tmp/kubeadm-config.yaml << EOF
apiVersion: kubeadm.k8s.io/v1beta3
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: $(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)
  bindPort: 6443
nodeRegistration:
  kubeletExtraArgs:
    cloud-provider: external
---
apiVersion: kubeadm.k8s.io/v1beta3
kind: ClusterConfiguration
kubernetesVersion: v1.28.0
clusterName: ${project_name}
controlPlaneEndpoint: $(curl -s http://169.254.169.254/latest/meta-data/local-ipv4):6443
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
apiServer:
  certSANs:
  - $(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)
  - $(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
etcd:
  local:
    dataDir: /var/lib/etcd
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
EOF

# Initialize cluster
kubeadm init --config=/tmp/kubeadm-config.yaml --upload-certs

# Configure kubectl for root user
mkdir -p /root/.kube
cp -i /etc/kubernetes/admin.conf /root/.kube/config
chown root:root /root/.kube/config

# Configure kubectl for ubuntu user
mkdir -p /home/ubuntu/.kube
cp -i /etc/kubernetes/admin.conf /home/ubuntu/.kube/config
chown ubuntu:ubuntu /home/ubuntu/.kube/config

# Install Flannel CNI
kubectl --kubeconfig=/etc/kubernetes/admin.conf apply -f https://github.com/flannel-io/flannel/releases/latest/download/kube-flannel.yml

# Generate join command and save locally (simplified - no SSM)
kubeadm token create --print-join-command > /tmp/k8s-join-command

# Make join command readable
chmod 644 /tmp/k8s-join-command

echo "Control plane setup completed successfully!"