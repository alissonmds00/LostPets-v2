import type { MouseEvent } from 'react';

/** Com modificador ou outro botão, o link abre em outra aba ou janela: isso continua sendo do navegador. */
export function cliqueEhDoNavegador(evento: MouseEvent): boolean {
  return evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button !== 0;
}
