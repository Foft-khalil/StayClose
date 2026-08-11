output "bucket_name" {
  description = "Nom du bucket S3 cree"
  value       = aws_s3_bucket.exports.bucket
}

output "bucket_arn" {
  description = "ARN du bucket S3 cree"
  value       = aws_s3_bucket.exports.arn
}
