import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import pino, { type DestinationStream } from 'pino';
import { AppModule } from './app.module.js';
import type { Config } from './config.js';
import { registrarRequisicoes } from './registro/requisicoes.js';

/** Monta a API como em produção; quem chama decide a porta. Os testes trocam o destino do log. */
export async function criarApp(
  config: Config,
  destinoDoLog: DestinationStream = pino.destination(1),
): Promise<INestApplication> {
  const adaptador = new ExpressAdapter();
  adaptador.use(registrarRequisicoes(pino({}, destinoDoLog)));
  const app = await NestFactory.create(AppModule.com(config, destinoDoLog), adaptador, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  return app;
}
