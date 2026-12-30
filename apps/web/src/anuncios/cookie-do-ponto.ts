export const COOKIE_DO_PONTO = 'ponto_de_partida';

/** Fora de `ponto-de-partida.ts`, que traz o esquema Zod: "Limpar" vai com a lista para o navegador. */
export function apagarPontoDePartida() {
  document.cookie = `${COOKIE_DO_PONTO}=; Path=/; Max-Age=0; SameSite=Lax`;
}
