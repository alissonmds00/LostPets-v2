import type { IncomingHttpHeaders, IncomingMessage } from 'node:http';
import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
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

/** O pedido que passou por `ExigirAceite`. `id` é o código da requisição. */
export type PedidoComConta = IncomingMessage & {
  id: string;
  conta: Awaited<ReturnType<SessoesComAceite['exigir']>>['conta'];
};

/** `SessoesComAceite` como guarda, para os envios com fotos: recusa antes de a API ler o corpo. */
@Injectable()
export class ExigirAceite implements CanActivate {
  constructor(private readonly comAceite: SessoesComAceite) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const pedido = contexto.switchToHttp().getRequest<PedidoComConta>();
    pedido.conta = (await this.comAceite.exigir(pedido.headers)).conta;
    return true;
  }
}
