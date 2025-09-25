output "control_plane_public_ip" {
  description = "IP público do control plane"
  value       = aws_instance.k8s_control_plane.public_ip
}

output "control_plane_private_ip" {
  description = "IP privado do control plane"
  value       = aws_instance.k8s_control_plane.private_ip
}

output "api_server_endpoint" {
  description = "Endpoint do API server (via Load Balancer)"
  value       = aws_lb.k8s_api.dns_name
}

output "cluster_name" {
  description = "Nome do cluster Kubernetes"
  value       = var.project_name
}

output "worker_asg_name" {
  description = "Nome do Auto Scaling Group dos workers"
  value       = aws_autoscaling_group.k8s_workers.name
}

output "api_load_balancer_arn" {
  description = "ARN do Load Balancer da API"
  value       = aws_lb.k8s_api.arn
}

output "ssh_key_name" {
  description = "Nome da chave SSH para acesso aos nós"
  value       = aws_key_pair.kubernetes.key_name
}