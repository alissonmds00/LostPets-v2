import { aproximar } from '@lost-pets/contracts';
import type { ServicosDaPublicacao } from '../tipos';

const ESPERA_MS = 20_000;

/** Pede a permissão e o ponto. O exato não sai desta função (ADR-0002). */
export const localizar: ServicosDaPublicacao['localizar'] = () =>
  new Promise((resolver) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolver({ em: 'obtida', ...aproximar(coords), margemEmMetros: coords.accuracy }),
      (erro) => resolver({ em: erro.code === erro.PERMISSION_DENIED ? 'negada' : 'indisponivel' }),
      { enableHighAccuracy: true, timeout: ESPERA_MS },
    );
  });
