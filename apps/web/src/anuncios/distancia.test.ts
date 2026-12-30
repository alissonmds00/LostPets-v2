// CA-71: o texto da linha de distância, a partir das três formas que a API devolve.
import type { Distancia } from '@lost-pets/contracts';
import { expect, test } from 'vitest';
import { textoDaDistancia } from './distancia';

const km = (quilometros: number): Distancia => ({ forma: 'quilometros', quilometros });

test.for<{ nome: string; distancia: Distancia; texto: string }>([
  { nome: 'abaixo de 2 km', distancia: { forma: 'abaixo_de_2_km' }, texto: 'A menos de 2 km' },
  { nome: '2 km', distancia: km(2), texto: 'A cerca de 2 km' },
  { nome: '999 km, sem separador', distancia: km(999), texto: 'A cerca de 999 km' },
  { nome: '1.000 km, com separador de milhar', distancia: km(1000), texto: 'A cerca de 1.000 km' },
  { nome: '4.321 km', distancia: km(4321), texto: 'A cerca de 4.321 km' },
  { nome: 'centro da cidade', distancia: { forma: 'centro_da_cidade' }, texto: 'Local aproximado: centro de Salvador' },
])('CA-71 texto da distância: $nome', ({ distancia, texto }) => {
  expect(textoDaDistancia(distancia, 'Salvador')).toBe(texto);
});
