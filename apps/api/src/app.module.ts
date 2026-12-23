import { Module, type DynamicModule } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import pino, { type DestinationStream } from 'pino';
import { AnunciosModule } from './anuncios/anuncios.module.js';
import { BancoModule } from './banco/banco.module.js';
import { CONFIG, type Config } from './config.js';

@Module({})
export class AppModule {
  static com(config: Config, destinoDoLog: DestinationStream = pino.destination(1)): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [
        // Os logs não levam a requisição inteira: ela traz o IP e os cabeçalhos do visitante.
        LoggerModule.forRoot({
          pinoHttp: [{ autoLogging: false, quietReqLogger: true }, destinoDoLog],
        }),
        BancoModule,
        AnunciosModule,
      ],
      providers: [{ provide: CONFIG, useValue: config }],
      exports: [CONFIG],
    };
  }
}
