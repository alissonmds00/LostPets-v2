export const ENTRAR = '/entrar';
export const PERFIL = '/perfil';
/** A volta ao Perfil com a definição da senha aberta. */
export const PERFIL_NA_SENHA = `${PERFIL}?abrir=senha`;
export const TERMOS = '/termos';
export const TEXTO_DOS_TERMOS = '/termos/texto';

/** Por onde o `proxy.ts` diz às páginas o endereço pedido, com a consulta. */
export const CABECALHO_DO_CAMINHO = 'x-caminho';

/** Para uma tela por onde a pessoa passa antes de voltar à página de origem. */
export function urlComOrigem(tela: typeof ENTRAR | typeof TERMOS | typeof TEXTO_DOS_TERMOS, origem: string): string {
  return `${tela}?${new URLSearchParams({ origem })}`;
}

/** O "Entrar" que traz a pessoa de volta à página onde ela está (CA-30). */
export function urlDeEntrarVoltandoA(caminho: string | null): string {
  if (!caminho || caminho === '/') return ENTRAR;
  // Já em Entrar, o endereço fica como está, para não perder a origem que ele traz.
  if (caminho === ENTRAR || caminho.startsWith(`${ENTRAR}?`)) return caminho;
  return urlComOrigem(ENTRAR, caminho);
}
