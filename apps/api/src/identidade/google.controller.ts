import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'node:http';
import { CABECALHO_DO_CODIGO, COOKIES_DE_SESSAO } from '@lost-pets/contracts';
import { Controller, Get, Headers, Inject, Logger, Query, Req, Res } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import { CONFIG, type Config } from '../config.js';
import { AUTENTICADOR, CAMINHO_DO_GOOGLE, type Autenticador } from './autenticador.js';
import { enderecoDeRetorno } from './endereco-de-retorno.js';
import { Sessoes } from './sessao.js';
import { Termos } from './termos.js';

/** Os erros com que a biblioteca responde quando a falha é nossa, e não do Google nem da pessoa. */
const FALHAS_DO_SISTEMA = ['internal_server_error', 'unable_to_create_user', 'unable_to_create_session'];

/** O navegador passa por aqui na ida ao Google e na volta. Toda falha o leva a Entrar, nunca a um erro cru. */
@Controller(CAMINHO_DO_GOOGLE)
export class GoogleController {
  private readonly logger = new Logger('Google');

  constructor(
    @Inject(AUTENTICADOR) private readonly autenticador: Autenticador,
    @Inject(CONFIG) private readonly config: Config,
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
  ) {}

  @Get()
  async iniciar(
    @Query('origem') origem: unknown,
    @Headers() cabecalhos: IncomingHttpHeaders,
    @Res() resposta: ServerResponse,
  ) {
    await this.levar(resposta, () =>
      this.autenticador.api.signInSocial({
        body: {
          provider: 'google',
          callbackURL: this.tela('/termos', origem),
          errorCallbackURL: this.tela('/entrar', origem),
        },
        headers: fromNodeHeaders(cabecalhos),
        asResponse: true,
      }),
    );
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
    await this.levar(
      resposta,
      () =>
        this.autenticador.api.callbackOAuth({
          method: 'GET',
          params: { id: 'google' },
          query: { code, state, error, iss },
          headers: cabecalhos,
          asResponse: true,
        }),
      (termos, cookies) => this.depoisDeEntrar(termos, cookies),
    );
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
    operacao: () => Promise<Response>,
    seguir: (destino: URL, cookies: string[]) => Promise<URL> = async (destino) => destino,
  ) {
    let destino: URL | undefined;
    try {
      const { headers } = await operacao();
      const cookies = headers.getSetCookie();
      for (const cookie of cookies) resposta.appendHeader('Set-Cookie', cookie);
      const endereco = headers.get('Location');
      if (endereco) destino = new URL(endereco);
      if (destino && !destino.searchParams.has('error')) destino = await seguir(destino, cookies);
    } catch (erro) {
      this.logger.error(`Falha no login (${erro instanceof Error ? erro.name : 'desconhecida'})`);
    }

    // A biblioteca acrescenta `error` ao endereço de Entrar, e só a ele.
    if (!destino || destino.searchParams.has('error')) {
      const doSistema = !destino || FALHAS_DO_SISTEMA.includes(destino.searchParams.get('error')!);
      destino ??= new URL(this.tela('/entrar'));
      destino.searchParams.delete('error');
      destino.searchParams.delete('error_description');
      destino.searchParams.set('aviso', doSistema ? 'falha-do-sistema' : 'google-falhou');
    }
    resposta.writeHead(302, { Location: destino.href }).end();
  }

  private tela(caminho: string, origem?: unknown): string {
    const url = new URL(this.config.WEB_URL + caminho);
    // Vai como dado, e não como destino: quem o recebe confere se é do próprio site.
    if (typeof origem === 'string' && origem) url.searchParams.set('origem', origem);
    return url.href;
  }
}
