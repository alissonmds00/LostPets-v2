import 'server-only';
import { COOKIES_DE_SESSAO, propriaContaSchema, type PropriaConta } from '@lost-pets/contracts';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';

/**
 * A conta de quem visita, ou `null` para um visitante. Sem cookie de sessão, a API nem é consultada (RNF-11). Se a
 * consulta falha, a página aparece como a um visitante, e a causa fica no registro. O `cache` do React faz a visita
 * inteira dividir a mesma consulta.
 */
export const buscarPropriaConta = cache(async (): Promise<PropriaConta | null> => {
  const guardados = await cookies();
  const sessao = COOKIES_DE_SESSAO.map((nome) => guardados.get(nome)).find((cookie) => cookie?.value);
  if (!sessao) return null;
  // O Next entrega o valor decodificado; a API espera como o navegador o mandou.
  const consulta = consultar(`${sessao.name}=${encodeURIComponent(sessao.value)}`);
  return consulta.catch(async (erro) => {
    await registrarFalha(erro);
    return null;
  });
});

async function consultar(cookie: string): Promise<PropriaConta | null> {
  const resposta = await pedirAApi('/conta', { cookie });
  if (resposta.status === 401) return null;
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta');
  return propriaContaSchema.parse(await resposta.json());
}

/** O navegador vai à API direto, e só aqui: o login com o Google começa e termina nela. */
export function urlDoLoginComGoogle(origem?: string): string {
  const base = process.env.API_URL_PUBLICA;
  if (!base) throw new Error('Variável de ambiente ausente: API_URL_PUBLICA (ver .env.example)');
  const url = new URL(`${base.replace(/\/+$/, '')}/entrar/google`);
  if (origem) url.searchParams.set('origem', origem);
  return url.href;
}
