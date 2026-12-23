import { randomUUID } from 'node:crypto';
import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import pino, { type DestinationStream } from 'pino';
import { AnunciosModule } from './anuncios/anuncios.module.js';
import { BancoModule } from './banco/banco.module.js';
import { CONFIG, type Config } from './config.js';
import { FiltroDeErros } from './erros/filtro-de-erros.js';
import { SaudeModule } from './saude/saude.module.js';

@Module({})
export class AppModule {
  static com(config: Config, destinoDoLog: DestinationStream = pino.destination(1)): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [
        // Os logs não levam a requisição inteira: ela traz o IP e os cabeçalhos do visitante.
        LoggerModule.forRoot({
          // O código da requisição é único entre reinícios e vai no corpo dos erros.
          pinoHttp: [{ autoLogging: false, quietReqLogger: true, genReqId: () => randomUUID() }, destinoDoLog],
        }),
        BancoModule,
        AnunciosModule,
        SaudeModule,
      ],
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: APP_FILTER, useClass: FiltroDeErros },
      ],
      exports: [CONFIG],
    };
  }
}
