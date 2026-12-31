import { senhaValida } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { APIError } from 'better-auth/api';
import { and, eq, ne } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { Recusa } from '../erros/recusa.js';
import { AUTENTICADOR, type Autenticador } from './autenticador.js';
import { conta, credencial, sessao } from './esquema.js';
import { LimiteDeSenha } from './limite-de-senha.js';
import { loginRecenteComGoogle, type SessaoAtual } from './sessao.js';

/** O nome que o Better Auth dá ao meio "e-mail e senha", e com que ele a procura ao entrar. */
const PROVEDOR_DA_SENHA = 'credential';

/** O erro único da biblioteca para e-mail sem conta, conta sem senha e senha errada. */
const SENHA_NAO_ACEITA = 'INVALID_EMAIL_OR_PASSWORD';

const daSenha = (contaId: string) =>
  and(eq(credencial.contaId, contaId), eq(credencial.provedor, PROVEDOR_DA_SENHA));

@Injectable()
export class Senhas {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(AUTENTICADOR) private readonly autenticador: Autenticador,
    private readonly limite: LimiteDeSenha,
  ) {}

  async existe(contaId: string): Promise<boolean> {
    return (await this.hashDaConta(contaId)) !== undefined;
  }

  private async hashDaConta(contaId: string, banco: Pick<Banco, 'select'> = this.banco): Promise<string | undefined> {
    const [senha] = await banco.select({ hash: credencial.hashDaSenha }).from(credencial).where(daSenha(contaId));
    return senha?.hash ?? undefined;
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
      const cookies = await this.abrirSessao(conhecida?.id, email, senha, cabecalhos);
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
  private async abrirSessao(
    contaId: string | undefined,
    email: string,
    senha: string,
    cabecalhos: Headers,
  ): Promise<string[] | undefined> {
    const hashAnterior = contaId && (await this.hashDaConta(contaId));
    try {
      const { headers, response } = await this.autenticador.api.signInEmail({
        body: { email, password: senha },
        headers: cabecalhos,
        returnHeaders: true,
      });
      if (contaId && !(await this.manterSessao(contaId, hashAnterior, response.token))) return undefined;
      return headers.getSetCookie();
    } catch (erro) {
      if (!(erro instanceof APIError) || erro.body?.code !== SENHA_NAO_ACEITA) throw erro;
      return undefined;
    }
  }

  /**
   * A biblioteca confere o hash e só depois cria a sessão: uma troca confirmada nesse intervalo não a encerraria. Se o
   * hash mudou, a sessão é desfeita (CA-28). A trava espera a troca em curso; a que vier depois já encontra a sessão.
   */
  private async manterSessao(contaId: string, hashConferido: string | undefined, chave: string): Promise<boolean> {
    return this.banco.transaction(async (transacao) => {
      await transacao.select({ id: conta.id }).from(conta).where(eq(conta.id, contaId)).for('share');
      if ((await this.hashDaConta(contaId, transacao)) === hashConferido) return true;
      await transacao.delete(sessao).where(eq(sessao.chave, chave));
      return false;
    });
  }

  /**
   * Define a primeira senha ou troca a que existe: grava o hash, zera os erros, encerra as outras sessões e registra,
   * tudo ou nada (CA-26, CA-27, CA-28, CA-33). Quem confirmou a identidade com o Google não precisa da senha atual. O
   * `setPassword` da biblioteca não faz nada disso: dela vem só o hash, para ela conferir a senha ao entrar.
   */
  async definirOuTrocar(
    contaId: string,
    atual: SessaoAtual,
    senhaNova: string,
    senhaAtual: string | undefined,
    codigoDaRequisicao: string,
  ): Promise<void> {
    if (!senhaValida(senhaNova)) throw new Recusa('senha_fora_do_tamanho');
    const confirmada = loginRecenteComGoogle(atual);
    const hashConferido = confirmada ? undefined : await this.conferirSenhaAtual(contaId, senhaAtual);
    // Fora da transação: é lento de propósito, e prenderia a conexão.
    const hashDaSenha = await (await this.autenticador.$context).password.hash(senhaNova);

    await emTransacao(this.banco, 0, async (transacao) => {
      // Uma gravação por vez na mesma conta.
      await transacao.select({ id: conta.id }).from(conta).where(eq(conta.id, contaId)).for('update');
      // Uma saída de todos os aparelhos, ou outra troca, pode ter encerrado esta sessão desde a conferência.
      const abertas = await transacao
        .select({ id: sessao.id })
        .from(sessao)
        .where(eq(sessao.contaId, contaId))
        .for('update');
      if (!abertas.some(({ id }) => id === atual.id)) throw new Recusa('sem_sessao');
      const anterior = await this.hashDaConta(contaId, transacao);
      // Outra troca desta mesma sessão passou na frente: a senha conferida já não é a atual.
      if (!confirmada && anterior !== hashConferido) throw new Recusa('senha_nao_aceita', 403);

      const agora = new Date();
      if (anterior === undefined) {
        await transacao.insert(credencial).values({
          contaId,
          provedor: PROVEDOR_DA_SENHA,
          identificador: contaId,
          hashDaSenha,
          criadaEm: agora,
          atualizadaEm: agora,
        });
      } else {
        await transacao.update(credencial).set({ hashDaSenha, atualizadaEm: agora }).where(daSenha(contaId));
      }
      await this.limite.zerar(contaId, transacao);
      await transacao.delete(sessao).where(and(eq(sessao.contaId, contaId), ne(sessao.id, atual.id)));
      await registrarAuditoria(transacao, {
        contaId,
        acao: anterior === undefined ? 'senha_definida' : 'senha_trocada',
        resultado: 'sucesso',
        codigoDaRequisicao,
      });
    });
  }

  /**
   * Devolve o hash com que a senha atual confere. Cada conferência conta para o limite do login, e a recusa é a mesma
   * com a senha errada ou bloqueada (CA-27, CA-28). Sem a atual, ou sem senha na conta, só o Google confirma.
   */
  private async conferirSenhaAtual(contaId: string, senhaAtual: string | undefined): Promise<string> {
    const hash = await this.hashDaConta(contaId);
    if (hash === undefined || senhaAtual === undefined) throw new Recusa('confirmar_identidade');
    const { password } = await this.autenticador.$context;
    if (await this.limite.reservar(contaId)) {
      if (await password.verify({ hash, password: senhaAtual })) return hash;
    } else {
      // Bloqueada, a senha nem é conferida: só o tempo dela é gasto.
      await password.hash(senhaAtual);
    }
    throw new Recusa('senha_nao_aceita', 403);
  }
}
