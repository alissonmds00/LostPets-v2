import { Module } from '@nestjs/common';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { AUTENTICADOR, criarAutenticador } from './autenticador.js';
import { ContaController } from './conta.controller.js';
import { GoogleController } from './google.controller.js';
import { SairController } from './sair.controller.js';
import { Sessoes } from './sessao.js';
import { TermosController } from './termos.controller.js';
import { Termos, VersaoDosTermos } from './termos.js';

@Module({
  controllers: [GoogleController, ContaController, TermosController, SairController],
  providers: [
    {
      provide: AUTENTICADOR,
      inject: [BANCO, CONFIG],
      useFactory: (banco: Banco, config: Config) => criarAutenticador(banco, config),
    },
    Sessoes,
    Termos,
    VersaoDosTermos,
  ],
  exports: [Sessoes],
})
export class IdentidadeModule {}
