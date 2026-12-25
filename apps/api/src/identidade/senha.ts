import { senhaValida } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { APIError } from 'better-auth/api';
import { and, eq, ne } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { Recusa } from '../erros/recusa.js';
import { AUTENTICADOR, type Autenticador } from './autenticador.js';
import { conta, credencial, sessao } from './esquema.js';
import { LimiteDeSenha } from './limite-de-senha.js';
import { loginRecenteComGoogle, type SessaoAtual } from './sessao.js';

/** O nome que o Better Auth dá ao meio "e-mail e senha", e com que ele a procura ao entrar. */
const PROVEDOR_DA_SENHA = 'credential';

/** O erro único da biblioteca para e-mail sem conta, conta sem senha e senha errada. */
const SENHA_NAO_ACEITA = 'INVALID_EMAIL_OR_PASSWORD';

@Injectable()
export class Senhas {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(AUTENTICADOR) private readonly autenticador: Autenticador,
    private readonly limite: LimiteDeSenha,
  ) {}

  async existe(contaId: string, banco: Pick<Banco, 'select'> = this.banco): Promise<boolean> {
    const senhas = await banco
      .select({ id: credencial.id })
      .from(credencial)
      .where(and(eq(credencial.contaId, contaId), eq(credencial.provedor, PROVEDOR_DA_SENHA)));
    return senhas.length > 0;
  }

  /**
   * Abre a sessão e devolve os cookies dela. Toda recusa custa um hash, registra a falha e responde o mesmo: nem o
   * tempo separa e-mail sem conta, conta sem senha, senha errada e bloqueada (CA-27). Os cabeçalhos levam o código da
   * requisição.
   */
  async entrar(email: string, senha: string, cabecalhos: Headers, codigoDaRequisicao: string): Promise<string[]> {
    const [conhecida] = await this.banco.select({ id: conta.id }).from(conta).where(eq(conta.email, email));
    // Antes de conferir a senha, para uma rajada em paralelo não passar do limite.
    if (!conhecida || (await this.limite.reservar(conhecida.id))) {
      const cookies = await this.abrirSessao(email, senha, cabecalhos);
      if (cookies) {
        if (conhecida) await this.limite.zerar(conhecida.id);
        return cookies;
      }
    } else {
      // Bloqueada, a senha nem é conferida: só o tempo dela é gasto, como a biblioteca faz sem conta ou sem senha.
      await (await this.autenticador.$context).password.hash(senha);
    }
    await registrarAuditoria(this.banco, {
      contaId: conhecida?.id ?? null,
      acao: 'falha_de_login',
      resultado: 'falha',
      codigoDaRequisicao,
    });
    throw new Recusa('senha_nao_aceita');
  }

  /** Os cookies da sessão nova, ou nada se a senha não foi aceita. Sem conta ou sem senha, a biblioteca calcula um hash. */
  private async abrirSessao(email: string, senha: string, cabecalhos: Headers): Promise<string[] | undefined> {
    try {
      const { headers } = await this.autenticador.api.signInEmail({
        body: { email, password: senha },
        headers: cabecalhos,
        returnHeaders: true,
      });
      return headers.getSetCookie();
    } catch (erro) {
      if (!(erro instanceof APIError) || erro.body?.code !== SENHA_NAO_ACEITA) throw erro;
      return undefined;
    }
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
