import type { Tipo } from '@lost-pets/contracts';

/** Cor chapada de cada tipo. Sempre acompanhada da palavra. */
export const FUNDO_DO_TIPO: Record<Tipo, string> = {
  perdido: 'bg-perdido text-sobre-perdido',
  encontrado: 'bg-encontrado text-sobre-encontrado',
  doacao: 'bg-doacao text-sobre-doacao',
};

/** Largura e corpo com que cada palavra preenche a mesma linha do cartaz. */
export const LETRA_DO_TIPO: Record<Tipo, string> = {
  perdido: 'font-stretch-103%',
  encontrado: 'font-stretch-62%',
  doacao: 'font-stretch-107%',
};
