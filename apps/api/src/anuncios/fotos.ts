import { randomUUID } from 'node:crypto';
import { DeleteObjectCommand, PutObjectCommand, type S3Client } from '@aws-sdk/client-s3';
import { ehFormatoAceito, MAIOR_LADO_DA_FOTO_EM_PIXELS, type MotivoDaFoto } from '@lost-pets/contracts';
import { Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import sharp from 'sharp';
import { armazenamentoDe, criarClienteS3 } from '../armazenamento/armazenamento.js';
import { CONFIG, type Config } from '../config.js';
import { causaDe } from '../erros/causa.js';
import { FotoRecusada } from '../erros/recusa.js';

const MAXIMO_DE_PIXELS = 50_000_000;

// Cada prazo vale para todas as fotos juntas, com as novas tentativas do SDK dentro dele. Somados ao da transação, em
// `transacao.ts`, ficam abaixo de 30 s (CA-45).
const PRAZO_PARA_GRAVAR_MS = 8_000;
const PRAZO_PARA_APAGAR_MS = 3_000;

@Injectable()
export class Fotos {
  private readonly logger = new Logger('Fotos');
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(@Inject(CONFIG) config: Config) {
    const armazenamento = armazenamentoDe(config);
    this.s3 = criarClienteS3(armazenamento);
    this.bucket = armazenamento.bucket;
  }

  /**
   * Recria e grava cada arquivo, e devolve as chaves na mesma ordem. `undefined` é o que passou do tamanho máximo.
   * Recusa sem gravar nada se algum não servir; se o armazenamento falhar, apaga o que gravou e responde 503.
   * `numeros` diz o lugar de cada arquivo no anúncio, para a recusa apontar a foto certa. Sem ele, vale a ordem.
   */
  async guardar(arquivos: (Uint8Array | undefined)[], numeros?: number[]): Promise<string[]> {
    const recriadas: Buffer[] = [];
    // Uma por vez: cinco fotos abertas juntas ocupariam a memória de uma só cinco vezes.
    for (const [i, arquivo] of arquivos.entries()) {
      const resultado = await recriar(arquivo);
      if (typeof resultado === 'string') throw new FotoRecusada({ numero: numeros?.[i] ?? i + 1, motivo: resultado });
      recriadas.push(resultado);
    }
    const chaves: string[] = [];
    const abortSignal = AbortSignal.timeout(PRAZO_PARA_GRAVAR_MS);
    try {
      for (const Body of recriadas) {
        // Sorteada, e sem o id do anúncio: o bucket é público, e a chave não pode ser adivinhada.
        const chave = `anuncios/${randomUUID()}.jpg`;
        // Antes do envio: sem resposta, a foto pode ter sido gravada.
        chaves.push(chave);
        await this.s3.send(new PutObjectCommand({ Bucket: this.bucket, Key: chave, Body, ContentType: 'image/jpeg' }), {
          abortSignal,
        });
      }
    } catch (erro) {
      await this.apagar(chaves);
      throw new ServiceUnavailableException(undefined, { cause: erro });
    }
    return chaves;
  }

  /** Nunca lança: quem chama já trata outra falha. A foto que não sair fica sem ligação com anúncio. */
  async apagar(chaves: string[]): Promise<void> {
    const abortSignal = AbortSignal.timeout(PRAZO_PARA_APAGAR_MS);
    const resultados = await Promise.allSettled(
      chaves.map((Key) => this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key }), { abortSignal })),
    );
    const falhas = resultados.filter((resultado) => resultado.status === 'rejected');
    if (falhas.length > 0) {
      this.logger.error(`Fotos soltas no armazenamento: até ${falhas.length} (${causaDe(falhas[0]!.reason)})`);
    }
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
      .resize({
        width: MAIOR_LADO_DA_FOTO_EM_PIXELS,
        height: MAIOR_LADO_DA_FOTO_EM_PIXELS,
        fit: 'inside',
        withoutEnlargement: true,
      })
      // O JPEG não tem transparência, que sem isto ficaria preta.
      .flatten({ background: '#ffffff' })
      .jpeg()
      .toBuffer();
  } catch {
    // A imagem está incompleta ou corrompida. A mensagem do `sharp` não interessa a ninguém.
    return 'ilegivel';
  }
}
