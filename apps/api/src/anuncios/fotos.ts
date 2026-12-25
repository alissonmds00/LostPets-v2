import { randomUUID } from 'node:crypto';
import { PutObjectCommand, type S3Client } from '@aws-sdk/client-s3';
import { Inject, Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { armazenamentoDe, criarClienteS3 } from '../armazenamento/armazenamento.js';
import { CONFIG, type Config } from '../config.js';

const MAIOR_LADO_EM_PIXELS = 1200;

@Injectable()
export class Fotos {
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(@Inject(CONFIG) config: Config) {
    const armazenamento = armazenamentoDe(config);
    this.s3 = criarClienteS3(armazenamento);
    this.bucket = armazenamento.bucket;
  }

  /** Recria e grava cada arquivo, e devolve as chaves na mesma ordem. */
  async guardar(arquivos: Uint8Array[]): Promise<string[]> {
    const chaves: string[] = [];
    // Uma por vez: cinco fotos abertas juntas ocupariam a memória de uma só cinco vezes.
    for (const arquivo of arquivos) {
      // Sorteada, e sem o id do anúncio: o bucket é público, e a chave não pode ser adivinhada.
      const chave = `anuncios/${randomUUID()}.jpg`;
      const Body = await recriar(arquivo);
      await this.s3.send(new PutObjectCommand({ Bucket: this.bucket, Key: chave, Body, ContentType: 'image/jpeg' }));
      chaves.push(chave);
    }
    return chaves;
  }
}

/** Uma imagem nova, só com os pixels: o `sharp` não copia os metadados. */
function recriar(arquivo: Uint8Array): Promise<Buffer> {
  return (
    sharp(arquivo)
      // Antes de os metadados sumirem, porque a orientação é um deles.
      .autoOrient()
      .resize({ width: MAIOR_LADO_EM_PIXELS, height: MAIOR_LADO_EM_PIXELS, fit: 'inside', withoutEnlargement: true })
      // O JPEG não tem transparência, que sem isto ficaria preta.
      .flatten({ background: '#ffffff' })
      .jpeg()
      .toBuffer()
  );
}
