/**
 * O anúncio que acabou de ser publicado nesta aba, para o detalhe confirmar uma única vez (CA-53). Fica só na memória:
 * recarregar apaga, e o endereço, que é o que se compartilha, não leva marca alguma.
 */
let publicado: string | undefined;

export function marcarRecemPublicado(id: string): void {
  publicado = id;
}

export function ehRecemPublicado(id: string): boolean {
  return publicado === id;
}

export function esquecerRecemPublicado(): void {
  publicado = undefined;
}
