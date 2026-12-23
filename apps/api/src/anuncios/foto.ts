/** O banco guarda só a chave; o bucket é público. */
export function urlDaFoto(urlBase: string, chave: string | null): string {
  return `${urlBase}/${chave}`;
}
