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

const FUSO = 'America/Sao_Paulo';
const dia = (data: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(data);

/** "hoje, às 18h40", "amanhã, às 9h15" ou "em 14 de janeiro, às 10h", no horário de Brasília. */
export function quandoPoderaPedir(instante: string, agora: Date): string {
  const data = new Date(instante);
  const [horas, minutos] = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: FUSO })
    .format(data)
    .split(':');
  const hora = Number(horas);
  const as = `${hora === 1 || hora === 0 ? 'à' : 'às'} ${hora}h${minutos === '00' ? '' : minutos}`;
  const faltam = (Date.parse(dia(data)) - Date.parse(dia(agora))) / 86_400_000;
  if (faltam <= 0) return `hoje, ${as}`;
  if (faltam === 1) return `amanhã, ${as}`;
  return `em ${new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: FUSO }).format(data)}, ${as}`;
}
