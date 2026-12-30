import type { Desfecho } from '@lost-pets/contracts';

export type Gravacao = 'publicado' | 'editado';

/**
 * O anúncio que acabou de ser publicado ou editado nesta aba, para o detalhe confirmar uma única vez (CA-53). Fica só na
 * memória: recarregar apaga, e o endereço, que é o que se compartilha, não leva marca alguma.
 */
let gravado: { id: string; como: Gravacao } | undefined;

export function marcarRecemGravado(id: string, como: Gravacao): void {
  gravado = { id, como };
}

export function recemGravado(id: string): Gravacao | undefined {
  return gravado?.id === id ? gravado.como : undefined;
}

export function esquecerRecemGravado(): void {
  gravado = undefined;
}

export interface Encerrado {
  titulo: string;
  desfecho: Desfecho;
}

/** Como `gravado`, para "Meus anúncios" confirmar o encerramento uma única vez (CA-84). */
let encerrado: Encerrado | undefined;

export function marcarRecemEncerrado(anuncio: Encerrado): void {
  encerrado = anuncio;
}

export function recemEncerrado(): Encerrado | undefined {
  return encerrado;
}

export function esquecerRecemEncerrado(): void {
  encerrado = undefined;
}
