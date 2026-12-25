import { Module } from '@nestjs/common';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { AUTENTICADOR, criarAutenticador } from './autenticador.js';
import { ContaController } from './conta.controller.js';
import { EntrarComSenhaController } from './entrar-com-senha.controller.js';
import { SessoesComAceite } from './exigir-aceite.js';
import { GoogleController } from './google.controller.js';
import { LimiteDeSenha } from './limite-de-senha.js';
import { Nomes } from './nome.js';
import { SairController } from './sair.controller.js';
import { SenhaController } from './senha.controller.js';
import { Senhas } from './senha.js';
import { Sessoes } from './sessao.js';
import { TermosController } from './termos.controller.js';
import { Termos, VersaoDosTermos } from './termos.js';

@Module({
  controllers: [GoogleController, EntrarComSenhaController, ContaController, SenhaController, TermosController, SairController],
  providers: [
    {
      provide: AUTENTICADOR,
      inject: [BANCO, CONFIG],
      useFactory: (banco: Banco, config: Config) => criarAutenticador(banco, config),
    },
    Sessoes,
    SessoesComAceite,
    Nomes,
    LimiteDeSenha,
    Senhas,
    Termos,
    VersaoDosTermos,
  ],
  exports: [Sessoes, SessoesComAceite],
})
export class IdentidadeModule {}
