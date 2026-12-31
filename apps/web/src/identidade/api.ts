import 'server-only';
import {
  COOKIES_DE_SESSAO,
  DURACAO_DA_SESSAO_EM_SEGUNDOS,
  erroDaApiSchema,
  propriaContaSchema,
  recusaDosTermosSchema,
  type PropriaConta,
} from '@lost-pets/contracts';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { atributosDoCookie } from './renovar-cookie';

/**
 * A conta de quem visita, `null` para um visitante, ou `'falha'`, com a causa no registro. Sem cookie de sessão, a API
 * nem é consultada (RNF-11). O `cache` do React faz a visita inteira dividir a mesma consulta.
 */
export const buscarPropriaConta = cache(async (): Promise<PropriaConta | null | 'falha'> => {
  const cookie = await cookieDeSessao();
  return cookie ? consultar(cookie).catch(registrarFalha) : null;
});

/** Com cookie e sem conta, a sessão terminou. */
export async function temCookieDeSessao(): Promise<boolean> {
  return (await cookieDeSessao()) !== null;
}

/** O cookie de sessão como o navegador o mandou: o Next entrega o valor decodificado. */
export async function cookieDeSessao(): Promise<string | null> {
  const guardados = await cookies();
  const sessao = COOKIES_DE_SESSAO.map((nome) => guardados.get(nome)).find((cookie) => cookie?.value);
  return sessao ? `${sessao.name}=${encodeURIComponent(sessao.value)}` : null;
}

/**
 * A API só altera dados com o `Origin` do site (CA-30). Vai o que o navegador mandou, e nunca um fixo: é ele que diz de
 * onde o pedido partiu.
 */
export async function origemDoNavegador(): Promise<Record<string, string>> {
  const origin = (await headers()).get('origin');
  return origin ? { origin } : {};
}

async function consultar(cookie: string): Promise<PropriaConta | null> {
  const resposta = await pedirAApi('/conta', { cabecalhos: { cookie } });
  if (resposta.status === 401) return null;
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta');
  return propriaContaSchema.parse(await resposta.json());
}

export type RespostaDaEntrada = 'entrou' | 'recusada' | 'falha';

/** Abre a sessão e a leva ao navegador. A recusa é uma só, sem o motivo (CA-27). */
export async function abrirSessaoComSenha(email: string, senha: string): Promise<RespostaDaEntrada> {
  try {
    const resposta = await pedirAApi('/entrar/senha', {
      metodo: 'POST',
      cabecalhos: await origemDoNavegador(),
      corpo: { email, senha },
    });
    if (resposta.status === 401) return 'recusada';
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/entrar/senha');
    await repassarCookieDeSessao(resposta);
    return 'entrou';
  } catch (erro) {
    return registrarFalha(erro);
  }
}

/** O `Set-Cookie` da API para no servidor do web: quem o grava no navegador é ele, e só em uma ação. */
async function repassarCookieDeSessao(resposta: Response): Promise<void> {
  for (const cookie of resposta.headers.getSetCookie()) {
    const [, nome, valor] = /^([^=]+)=([^;]*)/.exec(cookie) ?? [];
    if (!nome || !valor || !COOKIES_DE_SESSAO.includes(nome)) continue;
    // O Next codifica o valor de novo.
    (await cookies()).set(nome, decodeURIComponent(valor), {
      ...atributosDoCookie(nome),
      maxAge: DURACAO_DA_SESSAO_EM_SEGUNDOS,
    });
    return;
  }
  throw new Error('A API abriu a sessão sem o cookie dela');
}

/** `'sem-resposta'`: o web não sabe o resultado, e a API pode ter gravado ou vir a gravar. */
export type FalhaDaGravacao = 'falha' | 'sem-resposta';

/** Os erros de rede em que a conexão nem abriu. */
const SEM_CONEXAO = ['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN'];

/**
 * Para o `catch` de uma gravação. `'falha'` só quando é certo que nada foi gravado: a API respondeu com erro, ou a
 * conexão com ela nem abriu. No estouro do prazo ou na queda no meio do pedido, não há essa certeza.
 */
export async function falhaDaGravacao(erro: unknown): Promise<FalhaDaGravacao> {
  await registrarFalha(erro);
  return codigoDaFalha(erro).startsWith('HTTP_') || conexaoNemAbriu(erro) ? 'falha' : 'sem-resposta';
}

/**
 * A resposta de uma gravação que não era esperada, para chamar com `return await` dentro do `try`. No 503
 * `sem_confirmacao`, o banco não confirmou e pode ter gravado; nas demais, lança, e o `catch` dá a falha certa.
 */
export async function falhaDaResposta(resposta: Response, rota: string): Promise<'sem-resposta'> {
  const inesperada = respostaInesperada(resposta.status, rota);
  if (resposta.status === 503 && erroDaApiSchema.parse(await resposta.json()).codigo === 'sem_confirmacao') {
    await registrarFalha(inesperada);
    return 'sem-resposta';
  }
  throw inesperada;
}

/** O pedido não saiu daqui: é certo que a API não gravou nada. */
export const conexaoNemAbriu = (erro: unknown) => SEM_CONEXAO.includes(codigoDaFalha(erro));

function codigoDaFalha(erro: unknown): string {
  const { code, cause } = erro as { code?: unknown; cause?: { code?: unknown } };
  return String(cause?.code ?? code);
}

export type RespostaDoAceite = 'aceito' | 'versao-mudou' | 'sem-sessao' | FalhaDaGravacao;

export async function gravarAceite(versao: string): Promise<RespostaDoAceite> {
  const cookie = await cookieDeSessao();
  if (!cookie) return 'sem-sessao';
  try {
    const resposta = await pedirAApi('/conta/termos/aceite', {
      metodo: 'POST',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
      corpo: { versao },
    });
    if (resposta.ok) return 'aceito';
    if (resposta.status === 401) return 'sem-sessao';
    if (resposta.status === 409) return 'versao-mudou';
    return await falhaDaResposta(resposta, '/conta/termos/aceite');
  } catch (erro) {
    return falhaDaGravacao(erro);
  }
}

export type RespostaDaRecusa = 'conta-apagada' | 'recusou-versao-nova' | 'sem-sessao' | FalhaDaGravacao;

/** Quem decide entre apagar a conta e só sair é a API (CA-25). */
export async function gravarRecusa(): Promise<RespostaDaRecusa> {
  const cookie = await cookieDeSessao();
  if (!cookie) return 'sem-sessao';
  try {
    const resposta = await pedirAApi('/conta/termos/recusa', {
      metodo: 'POST',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
    });
    if (resposta.status === 401) return 'sem-sessao';
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta/termos/recusa');
    const { contaApagada } = recusaDosTermosSchema.parse(await resposta.json());
    return contaApagada ? 'conta-apagada' : 'recusou-versao-nova';
  } catch (erro) {
    return falhaDaGravacao(erro);
  }
}

export type RespostaDoNome = 'gravado' | 'sem-sessao' | 'falta-aceite' | FalhaDaGravacao;

export async function gravarNome(nome: string): Promise<RespostaDoNome> {
  const cookie = await cookieDeSessao();
  if (!cookie) return 'sem-sessao';
  try {
    const resposta = await pedirAApi('/conta', {
      metodo: 'PATCH',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
      corpo: { nome },
    });
    if (resposta.ok) return 'gravado';
    if (resposta.status === 401) return 'sem-sessao';
    // O outro 403 é o pedido vindo de outro site.
    if (resposta.status === 403 && erroDaApiSchema.parse(await resposta.json()).codigo === 'falta_aceite') {
      return 'falta-aceite';
    }
    return await falhaDaResposta(resposta, '/conta');
  } catch (erro) {
    return falhaDaGravacao(erro);
  }
}

export type RespostaDaSenha =
  'gravada' | 'atual-recusada' | 'confirmar-identidade' | 'sem-sessao' | 'falta-aceite' | FalhaDaGravacao;

export async function gravarSenha(senhaNova: string, senhaAtual?: string): Promise<RespostaDaSenha> {
  const cookie = await cookieDeSessao();
  if (!cookie) return 'sem-sessao';
  try {
    const resposta = await pedirAApi('/conta/senha', {
      metodo: 'PUT',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
      corpo: { senhaNova, senhaAtual },
    });
    if (resposta.ok) return 'gravada';
    if (resposta.status === 401) return 'sem-sessao';
    if (resposta.status === 403) {
      const { codigo } = erroDaApiSchema.parse(await resposta.json());
      if (codigo === 'falta_aceite') return 'falta-aceite';
      if (codigo === 'confirmar_identidade') return 'confirmar-identidade';
      if (codigo === 'senha_nao_aceita') return 'atual-recusada';
    }
    return await falhaDaResposta(resposta, '/conta/senha');
  } catch (erro) {
    return falhaDaGravacao(erro);
  }
}

export type RespostaDaSaida = 'saiu' | 'sem-sessao' | FalhaDaGravacao;

/** Sem sessão, "Sair" também é sucesso; "Sair de todos os aparelhos", não (CA-31). */
export async function pedirSaida(caminho: '/sair' | '/sair/todos'): Promise<RespostaDaSaida> {
  const cookie = await cookieDeSessao();
  if (!cookie) return caminho === '/sair' ? 'saiu' : 'sem-sessao';
  try {
    const resposta = await pedirAApi(caminho, {
      metodo: 'POST',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
    });
    if (resposta.ok) return 'saiu';
    if (resposta.status === 401) return 'sem-sessao';
    throw respostaInesperada(resposta.status, caminho);
  } catch (erro) {
    return falhaDaGravacao(erro);
  }
}

/** O `Set-Cookie` da API para no servidor do web: quem apaga o do navegador é ele, e só em uma ação. */
export async function apagarCookieDeSessao(): Promise<void> {
  const guardados = await cookies();
  for (const nome of COOKIES_DE_SESSAO) {
    if (guardados.has(nome)) guardados.set(nome, '', { ...atributosDoCookie(nome), maxAge: 0 });
  }
}

/** O navegador vai à API direto, e só aqui: o login com o Google começa e termina nela. */
export function urlDoLoginComGoogle(origem?: string): string {
  const base = process.env.API_URL_PUBLICA;
  if (!base) throw new Error('Variável de ambiente ausente: API_URL_PUBLICA (ver .env.example)');
  const url = new URL(`${base.replace(/\/+$/, '')}/entrar/google`);
  if (origem) url.searchParams.set('origem', origem);
  return url.href;
}
