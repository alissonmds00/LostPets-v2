/** Para onde levar a pessoa: a origem, se for uma página do site, ou a lista (CA-30). Equivale à do web. */
export function enderecoDeRetorno(origem: string | null, urlDoSite: string): URL {
  const lista = new URL('/', urlDoSite);
  if (!origem?.startsWith('/') || !URL.canParse(origem, urlDoSite)) return lista;
  // O navegador lê `//` e `/\` como outro site; aqui, a origem do endereço já montado decide.
  const destino = new URL(origem, urlDoSite);
  return destino.origin === lista.origin ? destino : lista;
}
