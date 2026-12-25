// O Google visto pela API: só a saída de rede para ele é interceptada; o resto passa.
import { randomUUID } from 'node:crypto';
import type { FalhaDoGoogle, PerfilDoGoogle } from './identidade.js';

const TROCA_DO_CODIGO = 'https://oauth2.googleapis.com/token';

export interface GoogleSimulado {
  /** O código que o navegador leva de volta à API. */
  emitirCodigo(): string;
  /** Quem a API recebe ao trocar o código. */
  confirmar(codigo: string, perfil: PerfilDoGoogle): void;
  /** O que acontece quando a API troca o código. O cancelamento não chega até aqui. */
  falhar(codigo: string, falha: Exclude<FalhaDoGoogle, 'cancelado'>): void;
  codigosEmitidos(): string[];
  chavesEmitidas(): string[];
}

export function simularGoogle(): GoogleSimulado {
  const perfis = new Map<string, PerfilDoGoogle>();
  const falhas = new Map<string, Exclude<FalhaDoGoogle, 'cancelado'>>();
  const codigos: string[] = [];
  const chaves: string[] = [];

  function emitirChave(chave: string): string {
    chaves.push(chave);
    return chave;
  }

  async function trocarCodigo(pedido: Request): Promise<Response> {
    const corpo = new URLSearchParams(await pedido.text());
    const codigo = corpo.get('code') ?? '';
    const falha = falhas.get(codigo);
    if (falha === 'fora') throw new TypeError('fetch failed');
    // Nunca responde, nem quando o teste acaba: quem desiste é a API.
    if (falha === 'lento') return new Promise<Response>(() => {});
    if (falha === 'resposta-invalida') return new Response('<html>manutenção</html>');
    const perfil = perfis.get(codigo);
    if (!perfil) return Response.json({ error: 'invalid_grant' }, { status: 400 });
    return Response.json({
      token_type: 'Bearer',
      expires_in: 3599,
      scope: 'openid email profile',
      access_token: emitirChave(`acesso-${randomUUID()}`),
      refresh_token: emitirChave(`renovacao-${randomUUID()}`),
      id_token: emitirChave(chaveDeIdentidade(perfil, corpo.get('client_id') ?? '')),
    });
  }

  const daRede = globalThis.fetch;
  globalThis.fetch = async (entrada, opcoes) => {
    const url = new URL(entrada instanceof Request ? entrada.url : entrada);
    if (!/(^|\.)(google|googleapis)\.com$/.test(url.hostname)) return daRede(entrada, opcoes);
    if (url.href === TROCA_DO_CODIGO) return trocarCodigo(new Request(entrada, opcoes));
    throw new Error(`Chamada ao Google sem simulação: ${url.origin}${url.pathname}`);
  };

  return {
    emitirCodigo() {
      const codigo = `codigo-${randomUUID()}`;
      codigos.push(codigo);
      return codigo;
    },
    confirmar: (codigo, perfil) => void perfis.set(codigo, perfil),
    falhar: (codigo, falha) => void falhas.set(codigo, falha),
    codigosEmitidos: () => [...codigos],
    chavesEmitidas: () => [...chaves],
  };
}

/** Um JWT sem assinatura válida: vindo direto do Google, a biblioteca só o decodifica. */
function chaveDeIdentidade(perfil: PerfilDoGoogle, cliente: string): string {
  const agora = Math.floor(Date.now() / 1000);
  const partes = [
    { alg: 'RS256', typ: 'JWT' },
    {
      iss: 'https://accounts.google.com',
      aud: cliente,
      sub: perfil.identificador,
      email: perfil.email,
      email_verified: perfil.emailVerificado,
      name: perfil.nome,
      picture: 'https://fotos.google.test/pessoa.jpg',
      iat: agora,
      exp: agora + 3600,
    },
  ];
  return [...partes.map((parte) => Buffer.from(JSON.stringify(parte)).toString('base64url')), 'assinatura'].join('.');
}
