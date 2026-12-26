import type { Ponto } from '@lost-pets/contracts';
import { CONTORNO } from './contorno.js';

/**
 * Cobre a simplificação do contorno e o arredondamento do ponto. Aceita cidades vizinhas coladas na fronteira. São 20 km
 * porque o litoral recortado do Maranhão tem terra a até 17 km do contorno, e a spec pede que as ilhas habitadas entrem.
 */
const FOLGA_EM_METROS = 20_000;
const METROS_POR_GRAU = 111_320;

/** Dentro do contorno do país ou a até cerca de 20 km dele (CA-43). */
export function ficaNoBrasil({ latitude, longitude }: Ponto): boolean {
  // Um plano com origem no ponto e medidas em metros: exato o bastante para a distância da folga.
  const metrosPorLongitude = METROS_POR_GRAU * Math.cos((latitude * Math.PI) / 180);
  return CONTORNO.some((anel) => {
    let dentro = false;
    for (let i = 1; i < anel.length; i++) {
      const [x1, y1] = [(anel[i - 1]![0] - longitude) * metrosPorLongitude, (anel[i - 1]![1] - latitude) * METROS_POR_GRAU];
      const [x2, y2] = [(anel[i]![0] - longitude) * metrosPorLongitude, (anel[i]![1] - latitude) * METROS_POR_GRAU];
      if (distanciaDaOrigem(x1, y1, x2, y2) <= FOLGA_EM_METROS) return true;
      // Uma semirreta para o leste cruza a borda um número ímpar de vezes quando sai de dentro.
      if (y1 > 0 !== y2 > 0 && x1 - (y1 * (x2 - x1)) / (y2 - y1) > 0) dentro = !dentro;
    }
    return dentro;
  });
}

/** Da origem ao trecho mais próximo do segmento. */
function distanciaDaOrigem(x1: number, y1: number, x2: number, y2: number): number {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const comprimento = dx * dx + dy * dy;
  const t = comprimento === 0 ? 0 : Math.min(1, Math.max(0, -(x1 * dx + y1 * dy) / comprimento));
  return Math.hypot(x1 + t * dx, y1 + t * dy);
}
