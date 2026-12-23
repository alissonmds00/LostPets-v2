export const TIPOS = ['perdido', 'encontrado', 'doacao'] as const;
export type Tipo = (typeof TIPOS)[number];

export type Especie = 'Cachorro' | 'Gato' | 'Outro';

export interface Foto {
  url: string;
}

/** O que a lista mostra. Contato e coordenada não existem neste modelo, de propósito. */
export interface ItemDaLista {
  id: string;
  tipo: Tipo;
  titulo: string;
  especie: Especie;
  fotoPrincipal: Foto;
  bairro: string;
  cidade: string;
  uf: string;
  /** Só o dia, `AAAA-MM-DD`. Ausente em Doação. */
  dataDoOcorrido?: string;
  /** Instante em UTC. */
  publicadoEm: string;
}

export interface Anuncio extends Omit<ItemDaLista, 'fotoPrincipal'> {
  fotos: Foto[];
  descricao: string;
  nome?: string;
  sexo?: 'Macho' | 'Fêmea';
  porte?: 'Pequeno' | 'Médio' | 'Grande';
  cor?: string;
  pontoDeReferencia?: string;
}
