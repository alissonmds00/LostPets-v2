// CA-46: a validação do WhatsApp é cálculo puro com muitas combinações. A API testa só os quatro casos da spec;
// aqui ficam as demais.
// Para ativar: troque `normalizarWhatsapp` pelo import da função do ticket e apague as linhas
// `skip('pendente: CA-46')`.
import { describe, expect, test } from 'vitest';

/** O número em E.164, ou `null` quando é recusado. */
const normalizarWhatsapp: (entrada: string) => string | null = () => {
  throw new Error('A implementar pelo ticket: validação do WhatsApp');
};

/** Os DDDs em uso no Brasil, pelo plano de numeração da Anatel. */
const DDDS = [
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48,
  49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99,
];
const DDDS_INEXISTENTES = Array.from({ length: 100 }, (_, ddd) => ddd).filter((ddd) => !DDDS.includes(ddd));

describe('CA-46 número brasileiro de WhatsApp', () => {
  test('CA-46 aceita celular e fixo de todos os DDDs', ({ skip }) => {
    skip('pendente: CA-46');
    for (const ddd of DDDS) {
      expect(normalizarWhatsapp(`(${ddd}) 90000-0001`), `${ddd}`).toBe(`+55${ddd}900000001`);
      expect(normalizarWhatsapp(`(${ddd}) 3000-0001`), `${ddd}`).toBe(`+55${ddd}30000001`);
    }
  });

  test('CA-46 recusa todo DDD fora da lista', ({ skip }) => {
    skip('pendente: CA-46');
    for (const ddd of DDDS_INEXISTENTES) {
      expect(normalizarWhatsapp(`(${String(ddd).padStart(2, '0')}) 90000-0001`), `${ddd}`).toBeNull();
    }
  });

  test.for([
    { entrada: '71900000001', saida: '+5571900000001' },
    { entrada: '(71)90000-0001', saida: '+5571900000001' },
    { entrada: ' 71 9 0000 0001 ', saida: '+5571900000001' },
    { entrada: '+5571900000001', saida: '+5571900000001' },
    { entrada: '+55 (71) 90000-0001', saida: '+5571900000001' },
    { entrada: '5571900000001', saida: '+5571900000001' },
    { entrada: '+55 71 3000-0001', saida: '+557130000001' },
    // O DDD 55 não pode ser confundido com o código do país.
    { entrada: '55900000001', saida: '+5555900000001' },
    { entrada: '(55) 3000-0001', saida: '+555530000001' },
  ])('CA-46 aceita "$entrada"', ({ entrada, saida }, { skip }) => {
    skip('pendente: CA-46');
    expect(normalizarWhatsapp(entrada)).toBe(saida);
  });

  test.for([
    '',
    '   ',
    '900000001',
    '30000001',
    '7190000001',
    '719000000011',
    '7180000001',
    '71100000001',
    '071900000001',
    '+1 212 555 0100',
    '+351 912 345 678',
    '+71900000001',
    '(71) 9000a-0001',
    '71900000001 ramal 2',
  ])('CA-46 recusa "%s"', (entrada, { skip }) => {
    skip('pendente: CA-46');
    expect(normalizarWhatsapp(entrada)).toBeNull();
  });
});
