import type { IncomingHttpHeaders } from 'node:http';
import { Inject, Injectable } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import { Recusa } from '../erros/recusa.js';
import { AUTENTICADOR, type Autenticador } from './autenticador.js';

const LOGIN_RECENTE_MS = 10 * 60_000;

export type SessaoAtual = Awaited<ReturnType<Sessoes['exigir']>>['sessao'];

/** Vale como confirmação de identidade: dispensa a senha atual (CA-26, CA-28). */
export function loginRecenteComGoogle({ meio, entrouEm }: SessaoAtual): boolean {
  return meio === 'google' && Date.now() - entrouEm.getTime() <= LOGIN_RECENTE_MS;
}

@Injectable()
export class Sessoes {
  constructor(@Inject(AUTENTICADOR) private readonly autenticador: Autenticador) {}

  /** A conta e a sessão de quem pede, conferidas no banco a cada pedido (RNF-08). Sem sessão válida, recusa. */
  async exigir(cabecalhos: IncomingHttpHeaders) {
    const atual = await this.atual(cabecalhos);
    if (!atual) throw new Recusa('sem_sessao');
    return atual;
  }

  /** Como `exigir`, para o que também vale sem sessão: `null` sem uma válida. */
  async atual(cabecalhos: IncomingHttpHeaders) {
    const atual = await this.autenticador.api.getSession({ headers: fromNodeHeaders(cabecalhos) });
    if (!atual) return null;
    const { user, session } = atual;
    return {
      conta: { id: user.id, nome: user.name, email: user.email },
      sessao: { id: session.id, meio: session.meio, entrouEm: session.createdAt },
    };
  }
}
