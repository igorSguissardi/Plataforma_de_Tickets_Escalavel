resource "aws_autoscaling_group" "k8s_workers_asg" {
  name             = "k8s-workers-asg"
  min_size         = var.asg_min
  max_size         = var.asg_max
  desired_capacity = var.asg_desired

  vpc_zone_identifier = aws_subnet.public[*].id

  launch_template {
    id      = aws_launch_template.k8s_worker_lt.id
    version = "$Latest"
  }

  health_check_type         = "EC2"
  health_check_grace_period = 300
  force_delete              = true

  tag {
    key                 = "Name"
    value               = "k8s-worker-asg"
    propagate_at_launch = false
  }

  tag {
    key                 = "kubernetes.io/cluster/k8s-cluster"
    value               = "owned"
    propagate_at_launch = true
  }

  instance_refresh {
    strategy = "Rolling"
    preferences {
      min_healthy_percentage = 50
    }
  }
}