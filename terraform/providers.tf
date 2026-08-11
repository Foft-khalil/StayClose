terraform {
  required_version = ">= 1.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Provider AWS pointe vers LocalStack (simulation locale, gratuite) au lieu
# d'un vrai compte AWS. Les identifiants ci-dessous sont des valeurs bidon :
# LocalStack ne les valide pas, il attend juste que le champ soit rempli.
provider "aws" {
  region = "eu-west-3"

  access_key = "test"
  secret_key = "test"

  skip_credentials_validation = true
  skip_requesting_account_id  = true
  skip_metadata_api_check     = true

  endpoints {
    s3  = "http://localhost:4566"
    iam = "http://localhost:4566"
    sts = "http://localhost:4566"
  }

  # LocalStack a besoin de l'adressage "path-style" pour S3
  # (http://localhost:4566/mon-bucket au lieu de http://mon-bucket.s3...)
  s3_use_path_style = true
}
