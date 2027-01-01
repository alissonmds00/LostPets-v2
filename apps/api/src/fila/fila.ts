import { Inject, Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { Queue } from 'bullmq';
import { CONFIG, type Config } from '../config.js';
import { causaDe } from '../erros/causa.js';

export const FILA_DA_VERIFICACAO = 'verificacao-de-fotos';

/** Só identificadores (ADR-0005). */
export interface TarefaDeVerificacao {
  fotoId: string;
}

@Injectable()
export class FilaDaVerificacao implements OnApplicationShutdown {
  private readonly logger = new Logger('Fila');
  private readonly fila: Queue<TarefaDeVerificacao>;

  constructor(@Inject(CONFIG) { REDIS_URL }: Pick<Config, 'REDIS_URL'>) {
    this.fila = new Queue(FILA_DA_VERIFICACAO, {
      // Com o Redis fora, criar a tarefa falha na hora, em vez de esperar por ele e segurar quem publica.
      connection: { url: REDIS_URL, enableOfflineQueue: false },
      skipWaitingForReady: true,
      skipVersionCheck: true,
      // A espera entre as tentativas é calculada no worker. A tarefa que termina sai da fila, para poder ser recriada.
      defaultJobOptions: { attempts: 5, backoff: { type: 'verificacao' }, removeOnComplete: true, removeOnFail: true },
    });
    // Sem ouvinte, a queda da conexão derrubaria o processo. Quem registra a falha é `criar`.
    this.fila.on('error', () => {});
  }

  /** Uma tarefa por foto; a que já tem uma não ganha outra. Nunca lança: o anúncio já está gravado. */
  async criar(fotoIds: string[]): Promise<void> {
    try {
      await this.fila.addBulk(fotoIds.map((fotoId) => ({ name: 'verificar', data: { fotoId }, opts: { jobId: fotoId } })));
    } catch (erro) {
      this.logger.error(`Fotos sem tarefa de verificação: ${fotoIds.length} (${causaDe(erro)})`);
    }
  }

  async onApplicationShutdown(): Promise<void> {
    // `true` só corta a conexão: o `close` da fila se despede do Redis e, com ele fora, falha e continua tentando.
    await this.fila.getBackend().close(true);
  }
}
