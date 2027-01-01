import type { S3Client } from '@aws-sdk/client-s3';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { fotoPorVerificar, gravarVerificacao } from '../anuncios/index.js';
import { armazenamentoDe, criarClienteS3, lerArquivo } from '../armazenamento/armazenamento.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type ConfigDoWorker } from '../config.js';
import { causaDe } from '../erros/causa.js';
import { classificar } from './openai.js';

/** Somado ao da OpenAI, ao do banco e às esperas, as 5 tentativas cabem em 5 minutos (CA-99). */
const PRAZO_PARA_LER_MS = 5_000;

@Injectable()
export class Verificacao {
  private readonly logger = new Logger('Verificacao');
  private readonly s3: S3Client;

  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: ConfigDoWorker,
  ) {
    this.s3 = criarClienteS3(armazenamentoDe(config));
  }

  /** Lança se não chegou a um resultado, para a fila tentar de novo. */
  async verificar(fotoId: string): Promise<void> {
    try {
      const foto = await fotoPorVerificar(this.banco, fotoId);
      if (!foto) return;
      const arquivo = await lerArquivo(this.s3, this.config.S3_BUCKET, foto.chave, PRAZO_PARA_LER_MS);
      const verificacao = await classificar(arquivo, this.config);
      await gravarVerificacao(this.banco, { anuncioId: foto.anuncioId, fotoId, verificacao });
    } catch (erro) {
      const causa = causaDe(erro);
      this.logger.warn(`Verificação da foto ${fotoId} falhou (${causa})`);
      // A fila guarda a mensagem e a pilha do erro: as originais podem trazer a chave da foto (RNF-36).
      // eslint-disable-next-line preserve-caught-error
      throw new Error(causa);
    }
  }
}
