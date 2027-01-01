import type { IncomingMessage } from 'node:http';
import { Inject, Injectable, NotFoundException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { conta } from './esquema.js';
import { SessoesComAceite } from './exigir-aceite.js';
import { Sessoes } from './sessao.js';

/** O papel, lido do banco a cada pedido. */
export async function ehAdministrador(banco: Banco, contaId: string): Promise<boolean> {
  const [lida] = await banco.select({ papel: conta.papel }).from(conta).where(eq(conta.id, contaId));
  return lida?.papel === 'administrador';
}

/**
 * Sem sessão ou sem o papel, lido do banco a cada pedido, o endereço não existe (CA-104). Vem antes de qualquer outra
 * guarda, para nenhuma recusa dela contar o contrário.
 */
@Injectable()
export class ExigirAdministrador implements CanActivate {
  constructor(
    private readonly sessoes: Sessoes,
    private readonly comAceite: SessoesComAceite,
    @Inject(BANCO) private readonly banco: Banco,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const atual = await this.sessoes.atual(contexto.switchToHttp().getRequest<IncomingMessage>().headers);
    if (!atual) throw new NotFoundException();
    if (!(await ehAdministrador(this.banco, atual.conta.id))) throw new NotFoundException();
    await this.comAceite.exigirDaConta(atual.conta.id);
    return true;
  }
}
