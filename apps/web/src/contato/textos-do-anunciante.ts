// Os textos de quem anunciou. Funções puras.
import type { Tipo } from '@lost-pets/contracts';
import { LUGAR_PUBLICO, type Alerta } from './textos';

/** Junto da lista de quem pediu (CA-93). */
export const ALERTA_A_QUEM_ANUNCIA: Record<Tipo, Alerta> = {
  perdido: {
    titulo: 'Desconfie de quem cobra para devolver',
    texto: 'Antes de combinar qualquer coisa, peça uma foto atual do pet. Não pague adiantado.',
  },
  encontrado: {
    titulo: 'Peça uma prova de que o pet é da pessoa',
    texto: 'Pode ser uma foto antiga dos dois juntos ou um sinal do pet que não aparece no anúncio.',
  },
  doacao: LUGAR_PUBLICO,
};

/** O texto do link que leva a "Quem pediu o contato". Sem a contagem, o nome da página (CA-92). */
export function rotuloDosPedidos(pedidos: number | undefined): string {
  if (pedidos === undefined) return 'Quem pediu o contato';
  if (pedidos === 0) return 'Nenhum pedido de contato';
  return pedidos === 1 ? '1 pedido de contato' : `${pedidos} pedidos de contato`;
}
