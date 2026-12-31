// Os textos do contato que dependem do tipo. Funções puras.
import type { Tipo } from '@lost-pets/contracts';

export interface Alerta {
  titulo: string;
  texto: string;
}

export const LUGAR_PUBLICO: Alerta = {
  titulo: 'Combine a entrega em um lugar público',
  texto: 'Prefira ir de dia e com mais alguém. Não passe o seu endereço.',
};

/** Junto do contato liberado (CA-93). */
export const ALERTA_A_QUEM_PEDE: Record<Tipo, Alerta> = {
  perdido: LUGAR_PUBLICO,
  encontrado: {
    titulo: 'Não pague adiantado para receber o pet',
    texto: 'Desconfie de quem cobra resgate, transporte ou taxa antes da entrega.',
  },
  doacao: {
    titulo: 'Não pague adiantado para adotar',
    texto: 'Desconfie de quem cobra reserva, transporte ou taxa antes da entrega.',
  },
};

export const mensagemDoWhatsapp = (titulo: string, link: string): string =>
  `Olá! Vi no Lost Pets o anúncio “${titulo}” e quero falar com você sobre ele.\n${link}`;

/** `whatsapp` como a API o guarda: `+55` e o número com DDD. */
export const enderecoDaConversa = (whatsapp: string, mensagem: string): string =>
  `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(mensagem)}`;

/** "(00) 90000-0101". `formatarWhatsapp` não serve: ela recusa o DDD 00 dos exemplos. */
export function numeroNaTela(whatsapp: string): string {
  const d = whatsapp.replace(/^\+55/, '');
  return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
}
