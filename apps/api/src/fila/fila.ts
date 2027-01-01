import { Inject, Injectable, Logger, Optional, type OnApplicationShutdown } from '@nestjs/common';
import { Queue } from 'bullmq';
import type { RedisOptions } from 'ioredis';
import { CONFIG, type Config } from '../config.js';
import { causaDe } from '../erros/causa.js';

export const FILA_DA_VERIFICACAO = 'verificacao-de-fotos';
/** À parte: a da verificação pode ser esvaziada sem levar a agenda junto. */
export const FILA_DA_RECONCILIACAO = 'reconciliacao';

/**
 * O Redis que mantém a conexão e não responde é largado, e o cliente se reconecta. Acima dos 10 s que o worker passa
 * esperando por uma tarefa.
 */
export const conexaoCom = (url: string) => ({ url, socketTimeout: 15_000 });

type Espera = Pick<RedisOptions, 'enableOfflineQueue' | 'commandTimeout'>;

/** Com o Redis fora, criar a tarefa falha na hora; com ele mudo, em 2 s. Assim, não segura quem publica. */
const SEM_ESPERAR: Espera = { enableOfflineQueue: false, commandTimeout: 2_000 };

/** Só identificadores (ADR-0005). */
export interface TarefaDeVerificacao {
  fotoId: string;
}

@Injectable()
export class FilaDaVerificacao implements OnApplicationShutdown {
  private readonly logger = new Logger('Fila');
  private readonly fila: Queue<TarefaDeVerificacao>;

  /** Com `espera` vazia, a tarefa é criada quando o Redis voltar: é o que o worker quer. */
  constructor(@Inject(CONFIG) { REDIS_URL }: Pick<Config, 'REDIS_URL'>, @Optional() espera: Espera = SEM_ESPERAR) {
    this.fila = new Queue(FILA_DA_VERIFICACAO, {
      connection: { ...conexaoCom(REDIS_URL), ...espera },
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
