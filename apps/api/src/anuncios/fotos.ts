import { randomUUID } from 'node:crypto';
import { PutObjectCommand, type S3Client } from '@aws-sdk/client-s3';
import { ehFormatoAceito, type MotivoDaFoto } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { armazenamentoDe, criarClienteS3 } from '../armazenamento/armazenamento.js';
import { CONFIG, type Config } from '../config.js';
import { FotoRecusada } from '../erros/recusa.js';

const MAIOR_LADO_EM_PIXELS = 1200;
const MAXIMO_DE_PIXELS = 50_000_000;

@Injectable()
export class Fotos {
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(@Inject(CONFIG) config: Config) {
    const armazenamento = armazenamentoDe(config);
    this.s3 = criarClienteS3(armazenamento);
    this.bucket = armazenamento.bucket;
  }

  /**
   * Recria e grava cada arquivo, e devolve as chaves na mesma ordem. `undefined` é o que passou do tamanho máximo.
   * Recusa sem gravar nada se algum não servir.
   */
  async guardar(arquivos: (Uint8Array | undefined)[]): Promise<string[]> {
    const recriadas: Buffer[] = [];
    // Uma por vez: cinco fotos abertas juntas ocupariam a memória de uma só cinco vezes.
    for (const [i, arquivo] of arquivos.entries()) {
      const resultado = await recriar(arquivo);
      if (typeof resultado === 'string') throw new FotoRecusada({ numero: i + 1, motivo: resultado });
      recriadas.push(resultado);
    }
    const chaves: string[] = [];
    for (const Body of recriadas) {
      // Sorteada, e sem o id do anúncio: o bucket é público, e a chave não pode ser adivinhada.
      const chave = `anuncios/${randomUUID()}.jpg`;
      await this.s3.send(new PutObjectCommand({ Bucket: this.bucket, Key: chave, Body, ContentType: 'image/jpeg' }));
      chaves.push(chave);
    }
    return chaves;
  }
}

/** Uma imagem nova, só com os pixels, porque o `sharp` não copia os metadados; ou o motivo de não dar. */
async function recriar(arquivo: Uint8Array | undefined): Promise<Buffer | MotivoDaFoto> {
  if (!arquivo) return 'tamanho';
  if (!ehFormatoAceito(arquivo)) return 'formato';
  try {
    // Só o cabeçalho: uma imagem enorme cabe em poucos bytes, e abri-la esgotaria a memória.
    const { width, height } = await sharp(arquivo, { limitInputPixels: false }).metadata();
    if (width * height > MAXIMO_DE_PIXELS) return 'tamanho';
    return await sharp(arquivo, { limitInputPixels: MAXIMO_DE_PIXELS })
      // Antes de os metadados sumirem, porque a orientação é um deles.
      .autoOrient()
      .resize({ width: MAIOR_LADO_EM_PIXELS, height: MAIOR_LADO_EM_PIXELS, fit: 'inside', withoutEnlargement: true })
      // O JPEG não tem transparência, que sem isto ficaria preta.
      .flatten({ background: '#ffffff' })
      .jpeg()
      .toBuffer();
  } catch {
    // A imagem está incompleta ou corrompida. A mensagem do `sharp` não interessa a ninguém.
    return 'ilegivel';
  }
}
