output "vpc_id" {
  description = "ID da VPC criada"
  value       = aws_vpc.this.id
}

output "public_subnet_ids" {
  description = "IDs das subnets públicas"
  value       = aws_subnet.public[*].id
}

output "asg_name" {
  description = "Nome do Auto Scaling Group"
  value       = aws_autoscaling_group.k8s_workers_asg.name
}

output "security_group_controlplane_id" {
  description = "ID do Security Group do Control Plane"
  value       = aws_security_group.k8s_controlplane.id
}

output "security_group_nodes_id" {
  description = "ID do Security Group dos Worker Nodes"
  value       = aws_security_group.k8s_nodes.id
}

output "iam_instance_profile_name" {
  description = "Nome do IAM Instance Profile"
  value       = aws_iam_instance_profile.ec2_profile.name
}