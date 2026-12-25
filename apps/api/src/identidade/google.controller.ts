import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'node:http';
import { CABECALHO_DO_CODIGO, COOKIES_DE_SESSAO } from '@lost-pets/contracts';
import { Controller, Get, Headers, Inject, Logger, Query, Req, Res } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { AUTENTICADOR, CAMINHO_DO_GOOGLE, EMAIL_NAO_VERIFICADO, type Autenticador } from './autenticador.js';
import { enderecoDeRetorno } from './endereco-de-retorno.js';
import { EMAIL_DE_OUTRA_CONTA } from './reconhecer-conta.js';
import { Sessoes } from './sessao.js';
import { Termos } from './termos.js';

/** Os erros com que a biblioteca responde quando a falha é nossa, e não do Google nem da pessoa. */
const FALHAS_DO_SISTEMA = ['internal_server_error', 'unable_to_create_user', 'unable_to_create_session', 'validation_failed'];

/** As chaves dos avisos de Entrar que não são falha do Google nem nossa. `access_denied` é o cancelamento. */
const AVISOS: Record<string, string> = {
  access_denied: 'cancelado',
  [EMAIL_NAO_VERIFICADO]: 'email-nao-verificado',
  [EMAIL_DE_OUTRA_CONTA]: 'email-de-outra-conta',
};

/** As recusas que são nossas, e não do Google: só elas geram "falha de login" (CA-32). */
const RECUSAS_AUDITADAS = [EMAIL_NAO_VERIFICADO, EMAIL_DE_OUTRA_CONTA];

/**
 * A biblioteca perde a origem quando ela mesma falha ou não reconhece o retorno. Este cookie a guarda para a volta
 * a Entrar, pelo tempo do vai e volta.
 */
const COOKIE_DA_ORIGEM = 'lost-pets.origem';
const DURACAO_DO_COOKIE_DA_ORIGEM_S = 10 * 60;

/** O navegador passa por aqui na ida ao Google e na volta. Toda falha o leva a Entrar, nunca a um erro cru. */
@Controller(CAMINHO_DO_GOOGLE)
export class GoogleController {
  private readonly logger = new Logger('Google');

  constructor(
    @Inject(AUTENTICADOR) private readonly autenticador: Autenticador,
    @Inject(CONFIG) private readonly config: Config,
    @Inject(BANCO) private readonly banco: Banco,
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
  ) {}

  @Get()
  async iniciar(
    @Query('origem') origem: unknown,
    @Headers() cabecalhos: IncomingHttpHeaders,
    @Res() resposta: ServerResponse,
  ) {
    resposta.appendHeader('Set-Cookie', this.guardarOrigem(origem));
    await this.levar(resposta, {
      origem,
      operacao: () =>
        this.autenticador.api.signInSocial({
          body: {
            provider: 'google',
            callbackURL: this.tela('/termos', origem),
            errorCallbackURL: this.tela('/entrar', origem),
          },
          headers: fromNodeHeaders(cabecalhos),
          asResponse: true,
        }),
    });
  }

  @Get('retorno')
  async retornar(
    @Query() consulta: Record<string, string>,
    @Req() pedido: IncomingMessage & { id: string },
    @Res() resposta: ServerResponse,
  ) {
    const cabecalhos = fromNodeHeaders(pedido.headers);
    // O navegador não o manda: é o dado por `registrarRequisicoes`, que vai para a auditoria do login.
    cabecalhos.set(CABECALHO_DO_CODIGO, pedido.id);
    const { code, state, error, iss } = consulta;
    await this.levar(resposta, {
      origem: origemGuardada(pedido.headers.cookie),
      operacao: () =>
        this.autenticador.api.callbackOAuth({
          method: 'GET',
          params: { id: 'google' },
          query: { code, state, error, iss },
          headers: cabecalhos,
          asResponse: true,
        }),
      entrou: (termos, cookies) => this.depoisDeEntrar(termos, cookies),
      // Cancelamento e problema do Google não geram registro (CA-32).
      recusou: async (erro, descricao) => {
        // Com `error` no pedido, o erro e a conta vêm de quem chamou, e não de uma recusa daqui.
        if (error !== undefined || !RECUSAS_AUDITADAS.includes(erro)) return;
        await registrarAuditoria(this.banco, {
          // Sem descrição, a biblioteca repete o código do erro: a conta não é conhecida.
          contaId: descricao === erro ? null : descricao,
          acao: 'falha_de_login',
          resultado: 'falha',
          codigoDaRequisicao: pedido.id,
        });
      },
    });
  }

  /** Quem já aceitou a versão atual vai direto à origem. */
  private async depoisDeEntrar(termos: URL, cookies: string[]): Promise<URL> {
    const sessao = cookies.find((cookie) => COOKIES_DE_SESSAO.some((nome) => cookie.startsWith(`${nome}=`)));
    if (!sessao) return termos;
    try {
      const { conta } = await this.sessoes.exigir({ cookie: sessao.split(';', 1)[0] });
      if ((await this.termos.situacao(conta.id)).faltaAceite) return termos;
      return enderecoDeRetorno(termos.searchParams.get('origem'), this.config.WEB_URL);
    } catch (erro) {
      // O login já aconteceu. A tela dos termos confere o aceite outra vez e segue para a origem.
      this.logger.error(`Falha ao conferir o aceite (${erro instanceof Error ? erro.name : 'desconhecida'})`);
      return termos;
    }
  }

  /** Repassa ao navegador os cookies e o destino que a biblioteca decidiu. */
  private async levar(
    resposta: ServerResponse,
    {
      origem,
      operacao,
      entrou = async (destino) => destino,
      recusou = async () => {},
    }: {
      origem: unknown;
      operacao: () => Promise<Response>;
      entrou?: (destino: URL, cookies: string[]) => Promise<URL>;
      recusou?: (erro: string, descricao: string | null) => Promise<void>;
    },
  ) {
    let destino: URL | undefined;
    try {
      const { headers } = await operacao();
      const cookies = headers.getSetCookie();
      for (const cookie of cookies) resposta.appendHeader('Set-Cookie', cookie);
      const endereco = headers.get('Location');
      if (endereco) destino = new URL(endereco);
      const erro = destino?.searchParams.get('error');
      if (erro) await recusou(erro, destino!.searchParams.get('error_description'));
      else if (destino) destino = await entrou(destino, cookies);
    } catch (erro) {
      this.logger.error(`Falha no login (${erro instanceof Error ? erro.name : 'desconhecida'})`);
      destino = undefined;
    }

    // A biblioteca acrescenta `error` ao endereço de Entrar, e só a ele.
    if (!destino || destino.searchParams.has('error')) {
      const erro = destino?.searchParams.get('error');
      const aviso = !erro || FALHAS_DO_SISTEMA.includes(erro) ? 'falha-do-sistema' : (AVISOS[erro] ?? 'google-falhou');
      // Sem destino, ou no endereço geral de erro, a origem vem de quem chamou.
      if (!destino?.searchParams.has('origem')) destino = new URL(this.tela('/entrar', origem));
      destino.searchParams.delete('error');
      destino.searchParams.delete('error_description');
      destino.searchParams.set('aviso', aviso);
    }
    resposta.writeHead(302, { Location: destino.href }).end();
  }

  /** Sem origem, apaga a de uma tentativa anterior. */
  private guardarOrigem(origem: unknown): string {
    const valor = typeof origem === 'string' ? encodeURIComponent(origem) : '';
    const atributos = [
      `${COOKIE_DA_ORIGEM}=${valor}`,
      `Path=/${CAMINHO_DO_GOOGLE}`,
      `Max-Age=${valor ? DURACAO_DO_COOKIE_DA_ORIGEM_S : 0}`,
      'HttpOnly',
      'SameSite=Lax',
    ];
    if (this.config.API_URL_PUBLICA.startsWith('https:')) atributos.push('Secure');
    return atributos.join('; ');
  }

  private tela(caminho: string, origem?: unknown): string {
    const url = new URL(this.config.WEB_URL + caminho);
    // Vai como dado, e não como destino: quem o recebe confere se é do próprio site.
    if (typeof origem === 'string' && origem) url.searchParams.set('origem', origem);
    return url.href;
  }
}

function origemGuardada(cookies: string | undefined): string | undefined {
  const valor = cookies?.split('; ').find((cookie) => cookie.startsWith(`${COOKIE_DA_ORIGEM}=`));
  try {
    return valor && decodeURIComponent(valor.slice(COOKIE_DA_ORIGEM.length + 1));
  } catch {
    return undefined;
  }
}
