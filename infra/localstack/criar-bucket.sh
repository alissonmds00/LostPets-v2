#!/bin/bash
# Cria o bucket de fotos com leitura pública. O LocalStack não guarda nada entre subidas.
set -euo pipefail

awslocal s3api create-bucket --bucket "$S3_BUCKET"
awslocal s3api put-bucket-policy --bucket "$S3_BUCKET" --policy "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [{
    \"Effect\": \"Allow\",
    \"Principal\": \"*\",
    \"Action\": \"s3:GetObject\",
    \"Resource\": \"arn:aws:s3:::$S3_BUCKET/*\"
  }]
}"
