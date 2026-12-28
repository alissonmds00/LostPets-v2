// Lógica pura do endereço por CEP: a normalização do CEP (CA-54, CA-55) e a mediana do script (CA-63).
// A normalização ainda não existe. Para ativar: importe a função, troque o TODO pelo `expect` e apague o `skip`.
import { describe, expect, test } from 'vitest';
import { pontoDoCep } from '../../../../scripts/cep/ponto.js';

/** `undefined`: não é um CEP. */
const ENTRADAS = [
  { entrada: '01001000', esperado: '01001000' },
  { entrada: '01001-000', esperado: '01001000' },
  { entrada: ' 01001-000 ', esperado: '01001000' },
  { entrada: '\t01001000\n', esperado: '01001000' },
  { entrada: '0100100', esperado: undefined },
  { entrada: '010010000', esperado: undefined },
  { entrada: '01001--000', esperado: undefined },
  { entrada: '01001 000', esperado: undefined },
  { entrada: '01.001-000', esperado: undefined },
  { entrada: '0100a000', esperado: undefined },
  { entrada: '', esperado: undefined },
];

/** Endereços do CNEFE de um CEP: [latitude, longitude, NV_GEO_COORD]. `undefined`: o CEP fica fora da tabela. */
const MEDIANAS: { caso: string; enderecos: [number, number, number][]; ponto?: [number, number] }[] = [
  { caso: 'um endereço só, com 3 casas', enderecos: [[-12.97142, -38.51083, 1]], ponto: [-12.971, -38.511] },
  {
    caso: 'quantidade ímpar, um eixo de cada vez',
    enderecos: [[-12.1, -38.9, 1], [-12.3, -38.1, 2], [-12.2, -38.5, 3]],
    ponto: [-12.2, -38.5],
  },
  { caso: 'quantidade par: média dos dois do meio', enderecos: [[-12.1, -38.1, 1], [-12.2, -38.2, 4]], ponto: [-12.15, -38.15] },
  { caso: 'níveis 5 e 6 não entram', enderecos: [[-12.1, -38.1, 4], [-20, -40, 5], [-21, -41, 6]], ponto: [-12.1, -38.1] },
  { caso: 'só níveis 5 e 6', enderecos: [[-20, -40, 5], [-21, -41, 6]] },
];

describe('CA-54 CA-55 normalização do CEP', () => {
  test.for(ENTRADAS)('CA-54 CA-55 %o', (_caso, { skip }) => {
    skip('pendente: CA-55');
    // TODO: expect(normalizarCep(entrada)).toBe(esperado)
  });
});

describe('CA-63 ponto do CEP no script', () => {
  test.for(MEDIANAS)('CA-63 $caso', ({ enderecos, ponto }) => {
    expect(pontoDoCep(enderecos)).toEqual(ponto);
  });
});
