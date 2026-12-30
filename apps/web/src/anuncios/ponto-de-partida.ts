import { aproximar, pontoDePartidaSchema, type PontoDePartida } from '@lost-pets/contracts';
import { COOKIE_DO_PONTO } from './cookie-do-ponto';

/** Recebe o valor já decodificado. O que não se entende é o mesmo que nenhum ponto (CA-73). */
export function lerPontoDePartida(valor = ''): PontoDePartida | undefined {
  try {
    return pontoDePartidaSchema.safeParse(JSON.parse(valor)).data;
  } catch {
    return undefined;
  }
}

/** Só o que o esquema declara, na grade: nem o ponto exato nem o CEP chegam ao cookie (CA-70). */
export const escreverPontoDePartida = (ponto: PontoDePartida): string =>
  encodeURIComponent(JSON.stringify(pontoDePartidaSchema.parse({ ...ponto, ...aproximar(ponto) })));

/** Sem data de expiração: acaba com a sessão do navegador. */
export function gravarPontoDePartida(ponto: PontoDePartida) {
  document.cookie = `${COOKIE_DO_PONTO}=${escreverPontoDePartida(ponto)}; Path=/; SameSite=Lax`;
}
