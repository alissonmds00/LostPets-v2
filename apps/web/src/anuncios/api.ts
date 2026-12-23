import 'server-only';
import { paginaDeAnunciosSchema, type PaginaDeAnuncios, type Tipo } from '@lost-pets/contracts';

/** Passado este tempo, a API é dada como fora do ar (CA-14). Vale também para a leitura do corpo. */
export const ESPERA_DA_API_MS = 5_000;

/**
 * Para o `.catch` de uma busca: a tela mostra a falha (CA-14), e o erro continua registrado no servidor,
 * como ficaria se não fosse tratado.
 */
export function registrarFalha(erro: unknown) {
  console.error(erro);
  return 'falha' as const;
}

/** Lida a cada pedido, e não no build: a mesma imagem serve a qualquer endereço. */
export function urlDaApi(caminho: string): string {
  const base = process.env.API_URL;
  if (!base) throw new Error('Variável de ambiente ausente: API_URL (ver .env.example)');
  return `${base}${caminho}`;
}

/**
 * `null` quando a API não entende o pedido (CA-06); lança quando ela falha ou demora. Sem cache: um anúncio que sai do ar some na visita
 * seguinte.
 */
export async function buscarLista({ tipo, cursor }: { tipo?: Tipo; cursor?: string } = {}): Promise<PaginaDeAnuncios | null> {
  const busca = new URLSearchParams();
  if (tipo !== undefined) busca.set('tipo', tipo);
  if (cursor !== undefined) busca.set('cursor', cursor);
  const resposta = await fetch(urlDaApi(`/anuncios?${busca}`), {
    cache: 'no-store',
    signal: AbortSignal.timeout(ESPERA_DA_API_MS),
  });
  if (resposta.status === 400) return null;
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} em /anuncios`);
  return paginaDeAnunciosSchema.parse(await resposta.json());
}
