#!/bin/bash
# Kubernetes AMI Build Script

set -e

echo "Building Kubernetes AMI..."

cd packer
packer validate k8s-ami.pkr.hcl
packer build k8s-ami.pkr.hcl
cd ..

echo "AMI build completed successfully!"
echo "Run './deploy.sh' to deploy infrastructure"