'use server';

import { pedirAApi, respostaInesperada } from '@/anuncios/api';

/** Pedida pelo navegador. Quem valida a UF é a API. */
export async function listarCidades(uf: string): Promise<string[]> {
  const resposta = await pedirAApi(`/cidades?${new URLSearchParams({ uf })}`);
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/cidades');
  return (await resposta.json()) as string[];
}
