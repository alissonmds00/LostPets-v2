import { addAbortSignal, type Readable } from 'node:stream';
import { buffer } from 'node:stream/consumers';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { ConfigDoArmazenamento } from '../config.js';

/** Bucket das fotos: LocalStack em desenvolvimento e nos testes, R2 em produção. */
export interface Armazenamento {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export function armazenamentoDe(config: ConfigDoArmazenamento): Armazenamento {
  return {
    endpoint: config.S3_ENDPOINT,
    bucket: config.S3_BUCKET,
    accessKeyId: config.S3_ACCESS_KEY_ID,
    secretAccessKey: config.S3_SECRET_ACCESS_KEY,
  };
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

/** O prazo vale para a leitura inteira, e não só para o começo da resposta. */
export async function lerArquivo(s3: S3Client, Bucket: string, Key: string, prazoMs: number): Promise<Buffer> {
  const abortSignal = AbortSignal.timeout(prazoMs);
  const { Body } = await s3.send(new GetObjectCommand({ Bucket, Key }), { abortSignal });
  return buffer(addAbortSignal(abortSignal, Body as Readable));
}
