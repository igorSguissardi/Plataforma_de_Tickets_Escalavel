variable "project_name" {
  description = "Nome do projeto"
  type        = string
}

variable "vpc_id" {
  description = "ID da VPC"
  type        = string
}

variable "public_subnet_ids" {
  description = "IDs das subnets públicas"
  type        = list(string)
}

variable "private_subnet_ids" {
  description = "IDs das subnets privadas"
  type        = list(string)
}

variable "security_group_k8s_control_plane_id" {
  description = "ID do security group do control plane"
  type        = string
}

variable "security_group_k8s_worker_nodes_id" {
  description = "ID do security group dos worker nodes"
  type        = string
}

variable "custom_ami_id" {
  description = "ID da AMI customizada (deixe vazio para usar Ubuntu padrão)"
  type        = string
  default     = ""
}

variable "control_plane_instance_type" {
  description = "Tipo da instância para o control plane"
  type        = string
  default     = "t3.medium"
}

variable "worker_instance_type" {
  description = "Tipo da instância para os workers"
  type        = string
  default     = "t3.medium"
}

variable "worker_min_size" {
  description = "Número mínimo de workers"
  type        = number
  default     = 1
}

variable "worker_max_size" {
  description = "Número máximo de workers"
  type        = number
  default     = 6
}

variable "worker_desired_capacity" {
  description = "Capacidade desejada de workers"
  type        = number
  default     = 2
}

variable "enable_deletion_protection" {
  description = "Habilitar proteção contra deleção"
  type        = bool
  default     = false
}

variable "enable_cluster_autoscaler" {
  description = "Habilitar cluster autoscaler"
  type        = bool
  default     = false
}