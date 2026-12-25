import { senhaValida } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, ne } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { Recusa } from '../erros/recusa.js';
import { AUTENTICADOR, type Autenticador } from './autenticador.js';
import { conta, credencial, sessao } from './esquema.js';
import { loginRecenteComGoogle, type SessaoAtual } from './sessao.js';

/** O nome que o Better Auth dá ao meio "e-mail e senha", e com que ele a procura ao entrar. */
const PROVEDOR_DA_SENHA = 'credential';

@Injectable()
export class Senhas {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(AUTENTICADOR) private readonly autenticador: Autenticador,
  ) {}

  async existe(contaId: string, banco: Pick<Banco, 'select'> = this.banco): Promise<boolean> {
    const senhas = await banco
      .select({ id: credencial.id })
      .from(credencial)
      .where(and(eq(credencial.contaId, contaId), eq(credencial.provedor, PROVEDOR_DA_SENHA)));
    return senhas.length > 0;
  }

  /**
   * Grava o hash, encerra as outras sessões e registra, tudo ou nada (CA-26, CA-28, CA-33). O `setPassword` da
   * biblioteca não faz os dois últimos: dela vem só o hash, para ela conferir a senha ao entrar.
   */
  async definir(contaId: string, atual: SessaoAtual, senha: string, codigoDaRequisicao: string): Promise<void> {
    if (!senhaValida(senha)) throw new Recusa('senha_fora_do_tamanho');
    if (!loginRecenteComGoogle(atual)) throw new Recusa('confirmar_identidade');
    // Fora da transação: é lento de propósito, e prenderia a conexão.
    const hashDaSenha = await (await this.autenticador.$context).password.hash(senha);

    await this.banco.transaction(async (transacao) => {
      // Uma definição por vez na mesma conta.
      await transacao.select({ id: conta.id }).from(conta).where(eq(conta.id, contaId)).for('update');
      // Uma saída de todos os aparelhos, ou outra definição, pode ter encerrado esta sessão desde a conferência.
      const abertas = await transacao
        .select({ id: sessao.id })
        .from(sessao)
        .where(eq(sessao.contaId, contaId))
        .for('update');
      if (!abertas.some(({ id }) => id === atual.id)) throw new Recusa('sem_sessao');
      // A troca chega em #42.
      if (await this.existe(contaId, transacao)) throw new Recusa('confirmar_identidade');

      const agora = new Date();
      await transacao.insert(credencial).values({
        contaId,
        provedor: PROVEDOR_DA_SENHA,
        identificador: contaId,
        hashDaSenha,
        criadaEm: agora,
        atualizadaEm: agora,
      });
      await transacao.delete(sessao).where(and(eq(sessao.contaId, contaId), ne(sessao.id, atual.id)));
      await registrarAuditoria(transacao, { contaId, acao: 'senha_definida', resultado: 'sucesso', codigoDaRequisicao });
    });
  }
}
