import type { Especie, ItemDaLista, Porte, Sexo, Tipo } from '@lost-pets/contracts';

export const ROTULO_DO_TIPO: Record<Tipo, string> = {
  perdido: 'Perdido',
  encontrado: 'Encontrado',
  doacao: 'Doação',
};

export const ROTULO_DA_ESPECIE: Record<Especie, string> = {
  cachorro: 'Cachorro',
  gato: 'Gato',
  outro: 'Outro',
};

export const ROTULO_DO_SEXO: Record<Sexo, string> = {
  macho: 'Macho',
  femea: 'Fêmea',
};

export const ROTULO_DO_PORTE: Record<Porte, string> = {
  pequeno: 'Pequeno',
  medio: 'Médio',
  grande: 'Grande',
};

export function descricaoDaFoto(
  a: Pick<ItemDaLista, 'especie' | 'tipo' | 'titulo' | 'bairro' | 'cidade'>,
): string {
  const especie = a.especie === 'outro' ? 'Pet' : ROTULO_DA_ESPECIE[a.especie];
  return `${especie}, anúncio de ${ROTULO_DO_TIPO[a.tipo]} em ${a.bairro}, ${a.cidade}: ${a.titulo}`;
}
