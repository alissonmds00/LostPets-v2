import type { IncomingMessage } from 'node:http';
import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { CONFIG, type Config } from '../config.js';
import { Recusa } from '../erros/recusa.js';

const SO_LEITURA = ['GET', 'HEAD', 'OPTIONS'];

/**
 * O cookie vai junto em pedidos disparados por outro site: o que altera dados só vale com o `Origin` do nosso (CA-30).
 * É uma guarda, e por isso recusa antes de qualquer efeito.
 */
@Injectable()
export class ConferirOrigem implements CanActivate {
  private readonly origemDoSite: string;

  constructor(@Inject(CONFIG) config: Config) {
    this.origemDoSite = new URL(config.WEB_URL).origin;
  }

  canActivate(contexto: ExecutionContext): boolean {
    const { method, headers } = contexto.switchToHttp().getRequest<IncomingMessage>();
    if (SO_LEITURA.includes(method!) || headers.origin === this.origemDoSite) return true;
    throw new Recusa('origem_recusada');
  }
}
