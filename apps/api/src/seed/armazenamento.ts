import { S3Client } from '@aws-sdk/client-s3';

/** Bucket das fotos: LocalStack em desenvolvimento e nos testes, R2 em produção. */
export interface Armazenamento {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export function criarClienteS3({ endpoint, accessKeyId, secretAccessKey }: Armazenamento): S3Client {
  return new S3Client({
    endpoint,
    // Vale no LocalStack; o R2 trata `us-east-1` como `auto`.
    region: 'us-east-1',
    credentials: { accessKeyId, secretAccessKey },
    // O LocalStack não atende o bucket como subdomínio.
    forcePathStyle: true,
    // O R2 não aceita os checksums que o SDK passou a enviar por padrão.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });
}
