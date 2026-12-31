import { describe, expect, test } from 'vitest';
import { quandoPoderaPedir } from './textos';

// 22h30 de 14 de janeiro em Brasília, já dia 15 em UTC.
const AGORA = new Date('2027-01-15T01:30:00Z');

describe('CA-87 o momento da próxima vaga, no horário de Brasília', () => {
  test.for([
    ['2027-01-15T02:40:00Z', 'hoje, às 23h40'],
    ['2027-01-15T03:00:00Z', 'amanhã, à 0h'],
    ['2027-01-15T04:05:00Z', 'amanhã, à 1h05'],
    ['2027-01-15T12:00:00Z', 'amanhã, às 9h'],
    ['2027-02-13T13:00:00Z', 'em 13 de fevereiro, às 10h'],
  ])('CA-87 %s vira "%s"', ([instante, texto]) => {
    expect(quandoPoderaPedir(instante!, AGORA)).toBe(texto);
  });
});
