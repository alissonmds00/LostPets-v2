#!/bin/bash
# Cria o bucket de fotos com as dos exemplos e leitura pública. O LocalStack community não guarda nada entre
# subidas, e o banco guarda: as fotos voltam aqui, sem rodar o seed, que mexeria nas datas.
set -euo pipefail

awslocal s3api create-bucket --bucket "$S3_BUCKET"
# As mesmas chaves do seed (`seed/<arquivo>`). Antes da política, que é o que o healthcheck espera.
awslocal s3 cp /fotos-de-exemplo "s3://$S3_BUCKET/seed/" --recursive --exclude '*' --include '*.jpg' \
  --content-type image/jpeg --only-show-errors
awslocal s3api put-bucket-policy --bucket "$S3_BUCKET" --policy "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [{
    \"Effect\": \"Allow\",
    \"Principal\": \"*\",
    \"Action\": \"s3:GetObject\",
    \"Resource\": \"arn:aws:s3:::$S3_BUCKET/*\"
  }]
}"
