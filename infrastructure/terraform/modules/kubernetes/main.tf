# Simplified Kubernetes module without IAM roles
# This version avoids IAM role creation to work with limited permissions

# Data sources (Ubuntu AMI data source removed - using hardcoded AMI ID)

data "aws_region" "current" {}
data "aws_caller_identity" "current" {}

locals {
  # Use custom AMI if available, otherwise fallback to hardcoded Ubuntu 22.04 AMI
  ami_id = var.custom_ami_id != "" ? var.custom_ami_id : "ami-0c02fb55956c7d316"
}

# Key Pair for SSH access
resource "aws_key_pair" "kubernetes" {
  key_name   = "${var.project_name}-k8s-key"
  public_key = file("~/.ssh/id_rsa.pub")

  tags = {
    Name = "${var.project_name}-k8s-key"
  }
}

# Control Plane Instance (Master)
resource "aws_instance" "k8s_control_plane" {
  ami                    = local.ami_id
  instance_type          = var.control_plane_instance_type
  key_name              = aws_key_pair.kubernetes.key_name
  vpc_security_group_ids = [var.security_group_k8s_control_plane_id]
  subnet_id             = var.public_subnet_ids[0]

  # No IAM instance profile to avoid role requirements
  associate_public_ip_address = true

  root_block_device {
    volume_type           = "gp3"
    volume_size           = 30
    delete_on_termination = true
    encrypted             = true
  }

  user_data = base64encode(templatefile("${path.module}/control_plane_user_data_simple.sh.tpl", {
    project_name = var.project_name
    region      = data.aws_region.current.name
  }))

  tags = {
    Name                                        = "${var.project_name}-k8s-control-plane"
    "kubernetes.io/cluster/${var.project_name}" = "owned"
    Role                                        = "control-plane"
  }
}

# Worker Nodes Launch Template (simplified)
resource "aws_launch_template" "k8s_workers" {
  name_prefix   = "${var.project_name}-k8s-workers-"
  image_id      = local.ami_id
  instance_type = var.worker_instance_type
  key_name      = aws_key_pair.kubernetes.key_name

  vpc_security_group_ids = [var.security_group_k8s_worker_nodes_id]

  # No IAM instance profile

  block_device_mappings {
    device_name = "/dev/sda1"
    ebs {
      volume_type           = "gp3"
      volume_size           = 30
      delete_on_termination = true
      encrypted             = true
    }
  }

  user_data = base64encode(templatefile("${path.module}/worker_user_data_simple.sh.tpl", {
    project_name      = var.project_name
    region           = data.aws_region.current.name
    control_plane_ip = aws_instance.k8s_control_plane.private_ip
  }))

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name                                        = "${var.project_name}-k8s-worker"
      "kubernetes.io/cluster/${var.project_name}" = "owned"
    }
  }

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-k8s-workers-lt"
  }
}

# Auto Scaling Group for Worker Nodes
resource "aws_autoscaling_group" "k8s_workers" {
  name                = "${var.project_name}-k8s-workers-asg"
  vpc_zone_identifier = var.public_subnet_ids
  min_size            = var.worker_min_size
  max_size            = var.worker_max_size
  desired_capacity    = var.worker_desired_capacity
  health_check_type   = "EC2"
  health_check_grace_period = 300

  launch_template {
    id      = aws_launch_template.k8s_workers.id
    version = "$Latest"
  }

  tag {
    key                 = "Name"
    value               = "${var.project_name}-k8s-worker"
    propagate_at_launch = true
  }

  tag {
    key                 = "kubernetes.io/cluster/${var.project_name}"
    value               = "owned"
    propagate_at_launch = true
  }

  lifecycle {
    create_before_destroy = true
  }
}

# ALB Target Group for Control Plane API
resource "aws_lb_target_group" "k8s_api" {
  name     = "${var.project_name}-k8s-api-tg"
  port     = 6443
  protocol = "TCP"
  vpc_id   = var.vpc_id

  health_check {
    enabled             = true
    healthy_threshold   = 2
    unhealthy_threshold = 2
    timeout             = 5
    interval            = 30
    port                = 6443
    protocol            = "TCP"
  }

  tags = {
    Name = "${var.project_name}-k8s-api-tg"
  }
}

# Target Group Attachment
resource "aws_lb_target_group_attachment" "k8s_api" {
  target_group_arn = aws_lb_target_group.k8s_api.arn
  target_id        = aws_instance.k8s_control_plane.id
  port             = 6443
}

# Network Load Balancer for API Server
resource "aws_lb" "k8s_api" {
  name               = "${var.project_name}-k8s-api-nlb"
  internal           = false
  load_balancer_type = "network"
  subnets            = var.public_subnet_ids

  enable_deletion_protection = var.enable_deletion_protection

  tags = {
    Name = "${var.project_name}-k8s-api-nlb"
  }
}

# NLB Listener
resource "aws_lb_listener" "k8s_api" {
  load_balancer_arn = aws_lb.k8s_api.arn
  port              = "6443"
  protocol          = "TCP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.k8s_api.arn
  }
}