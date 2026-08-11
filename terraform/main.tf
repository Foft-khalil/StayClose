resource "aws_s3_bucket" "exports" {
  bucket = var.bucket_name

  tags = {
    Project     = "keepintouch-backend"
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

resource "aws_s3_bucket_versioning" "exports" {
  bucket = aws_s3_bucket.exports.id

  versioning_configuration {
    status = "Enabled"
  }
}
