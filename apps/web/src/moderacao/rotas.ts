export const MODERACAO = '/moderacao';

/** A fila desde o começo ou, com o cursor, da parte que segue. */
export const urlDaModeracao = (cursor?: string): string =>
  cursor === undefined ? MODERACAO : `${MODERACAO}?${new URLSearchParams({ cursor })}`;
