import type {
  Desfecho,
  Especie,
  ItemDaLista,
  PontoDePartida,
  Porte,
  ProprioAnuncio,
  Raio,
  Sexo,
  Tipo,
} from '@lost-pets/contracts';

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

export const ROTULO_DO_ESTADO: Record<ProprioAnuncio['estado'], string> = {
  ativo: 'Ativo',
  em_analise: 'Em análise',
  encerrado: 'Encerrado',
  expirado: 'Expirado',
  suspenso: 'Suspenso',
};

export const ROTULO_DO_DESFECHO: Record<Desfecho, string> = {
  reencontrado: 'Reencontrado',
  adotado: 'Adotado',
  outro: 'Outro',
};

/** O caractere invisível depois do traço impede que a UF fique sozinha na linha de baixo. */
export const cidadeComUf = ({ cidade, uf }: Pick<ItemDaLista, 'cidade' | 'uf'>): string => `${cidade}–\u2060${uf}`;

/** Os de `raioSchema`, repetidos para o Zod não ir para o navegador. */
export const RAIOS: Raio[] = [2, 5, 10, 25, 50];

/** Completa "km de …" e "a distância até …". O CEP nunca aparece. */
export function rotuloDoPonto({ cidade, uf }: PontoDePartida): string {
  return cidade && uf ? `${cidade}–${uf}` : 'você';
}

export function descricaoDaFoto(
  a: Pick<ItemDaLista, 'especie' | 'tipo' | 'titulo' | 'bairro' | 'cidade'>,
): string {
  const especie = a.especie === 'outro' ? 'Pet' : ROTULO_DA_ESPECIE[a.especie];
  return `${especie}, anúncio de ${ROTULO_DO_TIPO[a.tipo]} em ${a.bairro}, ${a.cidade}: ${a.titulo}`;
}
