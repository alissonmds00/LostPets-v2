'use client';

import type { PontoDePartida, Raio, Tipo } from '@lost-pets/contracts';
import { createContext, use } from 'react';

export interface Busca {
  tipo?: Tipo;
  raio?: Raio;
  ponto?: PontoDePartida;
}

/** Quem recebe o foco, pelo `data-foco`, quando o controle tocado sai da tela. */
export type Foco = 'resumo' | 'perto';

interface NavegacaoDaBusca {
  /** A busca em uso ou, enquanto os anúncios não chegam, a escolhida. */
  atual: Busca;
  /** Vai ao começo da lista com a mudança e mantém o resto da busca. O ponto novo já está no cookie. */
  buscar: (mudanca: Busca, foco?: Foco) => void;
}

export const ContextoDaBusca = createContext<NavegacaoDaBusca | undefined>(undefined);

/** Para o que fica dentro de `NavegacaoDaLista`, inclusive no lugar dos anúncios. */
export function useBusca(): NavegacaoDaBusca {
  const navegacao = use(ContextoDaBusca);
  if (!navegacao) throw new Error('useBusca só funciona dentro de NavegacaoDaLista');
  return navegacao;
}
