variable "bucket_name" {
  description = "Nom du bucket S3 utilise pour stocker les exports/pieces jointes de Keep In Touch"
  type        = string
  default     = "keepintouch-exports"
}

variable "environment" {
  description = "Environnement cible (demo, dev, prod...)"
  type        = string
  default     = "demo"
}
