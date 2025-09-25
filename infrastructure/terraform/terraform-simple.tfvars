# Simplified deployment without conflicting resources
project_name = "ticketing-platform"
aws_region   = "us-east-1"

# Infrastructure Configuration
enable_nat_gateway         = false
enable_multi_az           = false
enable_deletion_protection = false

# Kubernetes Configuration
worker_min_size         = 1
worker_max_size         = 6
worker_desired_capacity = 2
worker_instance_type    = "t3.medium"
control_plane_instance_type = "t3.medium"

# Database Configuration - use different instance to avoid conflicts
db_instance_class = "db.t3.micro"

# Storage Configuration
allow_public_s3_bucket = false