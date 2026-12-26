import { z } from 'zod';

/** Os DDDs em uso no Brasil, pelo plano de numeração da Anatel. */
const DDDS = new Set(
  (
    '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 ' +
    '61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'
  ).split(' '),
);

export const dddExiste = (ddd: string): boolean => DDDS.has(ddd);

/**
 * Troca o que um "copiar" da agenda traz junto e parece certo na tela: tira as marcas de direção e os outros caracteres
 * invisíveis, e faz de cada traço tipográfico um hífen. Os espaços especiais já contam como espaço.
 */
const comoDigitado = (entrada: string) => entrada.replace(/\p{Cf}/gu, '').replace(/[\p{Pd}\u2212]/gu, '-');

/**
 * O número em E.164, como `+5571900000001`, ou `null` quando não é um celular ou fixo brasileiro.
 * Aceita máscara e +55.
 */
export function normalizarWhatsapp(entrada: string): string | null {
  const texto = comoDigitado(entrada).trim();
  if (!/^\+?[\d\s().-]*$/.test(texto)) return null;
  let digitos = texto.replace(/\D/g, '');
  if (texto.startsWith('+')) {
    if (!digitos.startsWith('55')) return null;
    digitos = digitos.slice(2);
  } else if (digitos.length > 11 && digitos.startsWith('55')) {
    // Até 11 dígitos, o 55 é o DDD, e não o código do país.
    digitos = digitos.slice(2);
  }
  // Celular: 9 e mais 8 dígitos. Fixo: de 2 a 5 e mais 7.
  if (!/^\d{2}(9\d{8}|[2-5]\d{7})$/.test(digitos) || !dddExiste(digitos.slice(0, 2))) return null;
  return `+55${digitos}`;
}

/** Aceita o número como a pessoa o escreve e entrega em E.164. */
export const whatsappSchema = z.string().transform((entrada, contexto) => {
  const numero = normalizarWhatsapp(entrada);
  if (numero) return numero;
  contexto.addIssue({ code: 'custom' });
  return z.NEVER;
});
