import type { ServerResponse } from 'node:http';
import { Module, type MiddlewareConsumer, type NestModule } from '@nestjs/common';
import { IdentidadeModule } from '../identidade/index.js';
import { ContagemConsulta } from './contagem.consulta.js';
import { ContagemController } from './contagem.controller.js';
import { PedirController } from './pedir.controller.js';
import { PedidosDeContato } from './pedir.js';
import { QuemPediuConsulta } from './quem-pediu.consulta.js';
import { QuemPediuController } from './quem-pediu.controller.js';

@Module({
  imports: [IdentidadeModule],
  controllers: [PedirController, QuemPediuController, ContagemController],
  providers: [PedidosDeContato, QuemPediuConsulta, ContagemConsulta],
})
export class ContatoModule implements NestModule {
  /** O contato não pode ficar em cache. É um middleware para valer também nas recusas das guardas. */
  configure(consumidor: MiddlewareConsumer): void {
    consumidor
      .apply((_pedido: unknown, resposta: ServerResponse, seguir: () => void) => {
        resposta.setHeader('cache-control', 'no-store');
        seguir();
      })
      .forRoutes(PedirController);
  }
}
