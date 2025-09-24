variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "ami_id" {
  type        = string
  description = "AMI id created by Packer (gold image)."
}

variable "instance_type" {
  type    = string
  default = "t3.medium"
}

variable "asg_desired" {
  type    = number
  default = 2
}

variable "asg_min" {
  type    = number
  default = 1
}

variable "asg_max" {
  type    = number
  default = 4
}

variable "kube_join_ssm_parameter" {
  type        = string
  default     = "/k8s/join-command"
  description = "SSM parameter name that will contain the kubeadm join command."
}