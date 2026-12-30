import type { Distancia } from '@lost-pets/contracts';

const milhar = new Intl.NumberFormat('pt-BR');

export function textoDaDistancia(distancia: Distancia, cidade: string): string {
  if (distancia.forma === 'centro_da_cidade') return `Local aproximado: centro de ${cidade}`;
  return distancia.forma === 'abaixo_de_2_km'
    ? 'A menos de 2 km'
    : `A cerca de ${milhar.format(distancia.quilometros)} km`;
}
