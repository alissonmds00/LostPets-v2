import type { IncomingMessage, ServerResponse } from 'node:http';
import { Controller, HttpCode, Inject, Post, Req, Res, UseGuards } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { AUTENTICADOR, type Autenticador } from './autenticador.js';
import { ConferirOrigem } from './conferir-origem.js';
import { sessao } from './esquema.js';
import { Sessoes } from './sessao.js';

@Controller('sair')
@UseGuards(ConferirOrigem)
export class SairController {
  constructor(
    @Inject(AUTENTICADOR) private readonly autenticador: Autenticador,
    @Inject(BANCO) private readonly banco: Banco,
    private readonly sessoes: Sessoes,
  ) {}

  /** Só a sessão deste aparelho. Sem sessão, também é sucesso (CA-31). */
  @Post()
  @HttpCode(204)
  async sair(@Req() pedido: IncomingMessage, @Res({ passthrough: true }) resposta: ServerResponse): Promise<void> {
    const atual = await this.sessoes.atual(pedido.headers);
    // Apagada aqui: a biblioteca engole a falha do banco, e a pessoa acharia que saiu.
    if (atual) await this.banco.delete(sessao).where(eq(sessao.id, atual.sessao.id));
    await this.apagarCookie(pedido, resposta);
  }

  /** Uma proteção: vale mesmo sem o aceite dos termos (CA-23). */
  @Post('todos')
  @HttpCode(204)
  async sairDeTodos(
    @Req() pedido: IncomingMessage & { id: string },
    @Res({ passthrough: true }) resposta: ServerResponse,
  ): Promise<void> {
    const { conta } = await this.sessoes.exigir(pedido.headers);
    await this.banco.transaction(async (transacao) => {
      const encerradas = await transacao.delete(sessao).where(eq(sessao.contaId, conta.id)).returning({ id: sessao.id });
      // Pedidos simultâneos: só o que encerrou registra.
      if (encerradas.length === 0) return;
      await registrarAuditoria(transacao, {
        contaId: conta.id,
        acao: 'saida_de_todos_os_aparelhos',
        resultado: 'sucesso',
        codigoDaRequisicao: pedido.id,
      });
    });
    await this.apagarCookie(pedido, resposta);
  }

  /** Os atributos do cookie são da biblioteca, que sabe com quais o gravou. */
  private async apagarCookie(pedido: IncomingMessage, resposta: ServerResponse) {
    const { headers } = await this.autenticador.api.signOut({ headers: fromNodeHeaders(pedido.headers), asResponse: true });
    for (const cookie of headers.getSetCookie()) resposta.appendHeader('Set-Cookie', cookie);
  }
}
