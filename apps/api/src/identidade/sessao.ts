import type { IncomingHttpHeaders } from 'node:http';
import { Inject, Injectable } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import { Recusa } from '../erros/recusa.js';
import { AUTENTICADOR, type Autenticador } from './autenticador.js';

@Injectable()
export class Sessoes {
  constructor(@Inject(AUTENTICADOR) private readonly autenticador: Autenticador) {}

  /** A conta e a sessão de quem pede, conferidas no banco a cada pedido (RNF-08). Sem sessão válida, recusa. */
  async exigir(cabecalhos: IncomingHttpHeaders) {
    const atual = await this.autenticador.api.getSession({ headers: fromNodeHeaders(cabecalhos) });
    if (!atual) throw new Recusa('sem_sessao');
    const { user, session } = atual;
    return {
      conta: { id: user.id, nome: user.name, email: user.email },
      sessao: { meio: session.meio, entrouEm: session.createdAt },
    };
  }
}
