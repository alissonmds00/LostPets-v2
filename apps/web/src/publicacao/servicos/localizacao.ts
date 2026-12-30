import { aproximar, MARGEM_MAXIMA_EM_METROS } from '@lost-pets/contracts';
import type { ResultadoDaLocalizacao } from '../tipos';

const ESPERA_MS = 20_000;

/** Para cima: 2.010 m não podem aparecer como os 2 km permitidos. */
export const quilometros = (metros: number) => `${new Intl.NumberFormat('pt-BR').format(Math.ceil(metros / 100) / 10)} km`;

/**
 * Pede a permissão e o ponto. O exato não sai desta função (ADR-0002). Se ele fica no Brasil, quem diz é a API, ao
 * publicar.
 */
export const localizar = (): Promise<ResultadoDaLocalizacao> =>
  new Promise((resolver) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const margemEmMetros = coords.accuracy;
        if (margemEmMetros > MARGEM_MAXIMA_EM_METROS) resolver({ em: 'imprecisa', margemEmMetros });
        else resolver({ em: 'obtida', ...aproximar(coords), margemEmMetros });
      },
      (erro) => resolver({ em: erro.code === erro.PERMISSION_DENIED ? 'negada' : 'indisponivel' }),
      { enableHighAccuracy: true, timeout: ESPERA_MS },
    );
  });
