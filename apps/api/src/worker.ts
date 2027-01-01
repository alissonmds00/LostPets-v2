import { Module, type DynamicModule } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Queue, Worker, type WorkerOptions } from 'bullmq';
import { Logger, LoggerModule } from 'nestjs-pino';
import pino, { type DestinationStream } from 'pino';
import { BancoModule } from './banco/banco.module.js';
import { CONFIG, configDoWorkerSchema, lerConfigOuEncerrar, type ConfigDoWorker } from './config.js';
import { causaDe } from './erros/causa.js';
import {
  conexaoCom,
  FILA_DA_RECONCILIACAO,
  FILA_DA_VERIFICACAO,
  FilaDaVerificacao,
  type TarefaDeVerificacao,
} from './fila/fila.js';
import { Reconciliacao, Verificacao } from './moderacao/index.js';

/** Fotos verificadas ao mesmo tempo: as de um anúncio cheio. */
const SIMULTANEAS = 5;

const PERIODO_DA_RECONCILIACAO_MS = 5 * 60_000;

@Module({})
class WorkerModule {
  static com(config: ConfigDoWorker, destinoDoLog: DestinationStream): DynamicModule {
    return {
      module: WorkerModule,
      global: true,
      imports: [LoggerModule.forRoot({ pinoHttp: [{}, destinoDoLog] }), BancoModule],
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: FilaDaVerificacao, useValue: new FilaDaVerificacao(config, {}) },
        Verificacao,
        Reconciliacao,
      ],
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
  const reconciliacao = app.get(Reconciliacao);
  const connection = conexaoCom(config.REDIS_URL);

  const trabalhador = new Worker<TarefaDeVerificacao>(
    FILA_DA_VERIFICACAO,
    ({ data }) => verificacao.verificar(data.fotoId),
    {
      ...trava,
      connection,
      concurrency: SIMULTANEAS,
      settings: { backoffStrategy: (tentativas) => config.VERIFICACAO_ATRASO_EM_MS * 2 ** (tentativas - 1) },
    },
  );
  const agenda = new Queue(FILA_DA_RECONCILIACAO, {
    connection,
    defaultJobOptions: { removeOnComplete: true, removeOnFail: true },
  });
  const reconciliador = new Worker(FILA_DA_RECONCILIACAO, () => reconciliacao.reconciliar(), { connection });
  const registrarFalha = (erro: unknown) => logger.error(`Falha na fila (${causaDe(erro)})`, 'Fila');
  trabalhador.on('error', registrarFalha);
  agenda.on('error', registrarFalha);
  reconciliador.on('error', registrarFalha);
  reconciliador.on('failed', (_, erro) => logger.error(`Reconciliação falhou (${causaDe(erro)})`, 'Fila'));

  // A cada conexão, e não só na partida: o Redis pode ter voltado vazio. Repetir não cria outra nem muda o horário.
  agenda.getBackend().on('ready', () => {
    Promise.all([
      // Uma por vez, mesmo com mais de um worker.
      agenda.setGlobalConcurrency(1),
      agenda.upsertJobScheduler('reconciliar', {
        every: PERIODO_DA_RECONCILIACAO_MS,
        startDate: Date.now() + PERIODO_DA_RECONCILIACAO_MS,
      }),
    ]).catch(registrarFalha);
  });

  return {
    trabalhador,
    /** O que a agenda dispara. */
    reconciliar: () => reconciliacao.reconciliar(),
    /** Espera as tarefas em andamento (RNF-37). `semEsperar` é para os testes simularem uma queda. */
    async parar({ semEsperar = false } = {}): Promise<void> {
      await Promise.all([trabalhador.close(semEsperar), reconciliador.close(semEsperar)]);
      await agenda.getBackend().close(true);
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
