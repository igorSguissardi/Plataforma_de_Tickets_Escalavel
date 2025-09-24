data "template_file" "worker_user_data" {
  template = file("${path.module}/worker_user_data.sh.tpl")
  vars = {
    kube_join_ssm_parameter = var.kube_join_ssm_parameter
  }
}

resource "aws_launch_template" "k8s_worker_lt" {
  name_prefix   = "k8s-worker-lt-"
  image_id      = var.ami_id
  instance_type = var.instance_type

  vpc_security_group_ids = [aws_security_group.k8s_nodes.id]

  iam_instance_profile {
    name = aws_iam_instance_profile.ec2_profile.name
  }

  user_data = base64encode(data.template_file.worker_user_data.rendered)

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name = "k8s-worker"
      Type = "kubernetes-worker"
    }
  }

  tags = {
    Name = "k8s-worker-launch-template"
  }
}