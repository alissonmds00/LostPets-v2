import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import type { DestinationStream } from 'pino';
import { AppModule } from './app.module.js';
import type { Config } from './config.js';

/** Monta a API como em produção; quem chama decide a porta. Os testes trocam o destino do log. */
export async function criarApp(config: Config, destinoDoLog?: DestinationStream): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.com(config, destinoDoLog), { bufferLogs: true });
  app.useLogger(app.get(Logger));
  return app;
}
