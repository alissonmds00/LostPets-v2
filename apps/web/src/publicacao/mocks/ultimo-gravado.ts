import type { Rascunho } from '../tipos';

/** O que foi publicado ou salvo nesta visita, para o detalhe mostrar os dados da pessoa. Some ao recarregar. */
let ultimo: Rascunho | null = null;
export const guardarGravado = (rascunho: Rascunho) => {
  ultimo = rascunho;
};
export const ultimoGravado = () => ultimo;
