import type { IncomingHttpHeaders } from 'node:http';
import { Injectable } from '@nestjs/common';
import { Recusa } from '../erros/recusa.js';
import { Sessoes } from './sessao.js';
import { Termos } from './termos.js';

@Injectable()
export class SessoesComAceite {
  constructor(
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
  ) {}

  /** Como `Sessoes.exigir`, para o que só vale com o aceite da versão atual dos termos (CA-23). */
  async exigir(cabecalhos: IncomingHttpHeaders) {
    const atual = await this.sessoes.exigir(cabecalhos);
    if ((await this.termos.situacao(atual.conta.id)).faltaAceite) throw new Recusa('falta_aceite');
    return atual;
  }
}
