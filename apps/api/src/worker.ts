import { Module, type DynamicModule } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Worker, type WorkerOptions } from 'bullmq';
import { Logger, LoggerModule } from 'nestjs-pino';
import pino, { type DestinationStream } from 'pino';
import { BancoModule } from './banco/banco.module.js';
import { CONFIG, configDoWorkerSchema, lerConfigOuEncerrar, type ConfigDoWorker } from './config.js';
import { causaDe } from './erros/causa.js';
import { FILA_DA_VERIFICACAO, type TarefaDeVerificacao } from './fila/fila.js';
import { Verificacao } from './moderacao/index.js';

/** Fotos verificadas ao mesmo tempo: as de um anúncio cheio. */
const SIMULTANEAS = 5;

@Module({})
class WorkerModule {
  static com(config: ConfigDoWorker, destinoDoLog: DestinationStream): DynamicModule {
    return {
      module: WorkerModule,
      global: true,
      imports: [LoggerModule.forRoot({ pinoHttp: [{}, destinoDoLog] }), BancoModule],
      providers: [{ provide: CONFIG, useValue: config }, Verificacao],
      exports: [CONFIG],
    };
  }
}

/** Monta o worker como em produção, já recebendo tarefas. Os testes trocam o destino do log e encurtam a trava. */
export async function criarWorker(
  config: ConfigDoWorker,
  destinoDoLog: DestinationStream = pino.destination(1),
  trava: Pick<WorkerOptions, 'lockDuration' | 'stalledInterval'> = {},
) {
  const app = await NestFactory.createApplicationContext(WorkerModule.com(config, destinoDoLog), { bufferLogs: true });
  const logger = app.get(Logger);
  app.useLogger(logger);
  const verificacao = app.get(Verificacao);

  const trabalhador = new Worker<TarefaDeVerificacao>(
    FILA_DA_VERIFICACAO,
    ({ data }) => verificacao.verificar(data.fotoId),
    {
      ...trava,
      connection: { url: config.REDIS_URL },
      concurrency: SIMULTANEAS,
      settings: { backoffStrategy: (tentativas) => config.VERIFICACAO_ATRASO_EM_MS * 2 ** (tentativas - 1) },
    },
  );
  trabalhador.on('error', (erro) => logger.error(`Falha na fila (${causaDe(erro)})`, 'Fila'));

  return {
    trabalhador,
    /** Espera as tarefas em andamento (RNF-37). `semEsperar` é para os testes simularem uma queda. */
    async parar({ semEsperar = false } = {}): Promise<void> {
      await trabalhador.close(semEsperar);
      await app.close();
    },
  };
}

if (import.meta.main) {
  const worker = await criarWorker(lerConfigOuEncerrar(configDoWorkerSchema));
  for (const sinal of ['SIGTERM', 'SIGINT'] as const) {
    process.once(sinal, () => void worker.parar().then(() => process.exit(0)));
  }
}
