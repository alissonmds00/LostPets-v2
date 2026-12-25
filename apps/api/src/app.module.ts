import { CAMPO_DO_CODIGO_NO_LOG } from '@lost-pets/contracts';
import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import type { DestinationStream } from 'pino';
import { AnunciosModule } from './anuncios/anuncios.module.js';
import { BancoModule } from './banco/banco.module.js';
import { CONFIG, type Config } from './config.js';
import { FiltroDeErros } from './erros/filtro-de-erros.js';
import { IdentidadeModule } from './identidade/index.js';
import { LocalizacaoModule } from './localizacao/index.js';
import { SaudeModule } from './saude/saude.module.js';

@Module({})
export class AppModule {
  static com(config: Config, destinoDoLog: DestinationStream): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [
        // Aqui, só as linhas escritas durante a requisição, com o código dela; a da própria requisição é
        // de `registrarRequisicoes`.
        LoggerModule.forRoot({
          pinoHttp: [
            { autoLogging: false, quietReqLogger: true, customAttributeKeys: { reqId: CAMPO_DO_CODIGO_NO_LOG } },
            destinoDoLog,
          ],
        }),
        BancoModule,
        AnunciosModule,
        IdentidadeModule,
        LocalizacaoModule,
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
