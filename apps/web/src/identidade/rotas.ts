export const ENTRAR = '/entrar';
export const PERFIL = '/perfil';
export const TERMOS = '/termos';
export const TEXTO_DOS_TERMOS = '/termos/texto';

/** Para uma tela por onde a pessoa passa antes de voltar à página de origem. */
export function urlComOrigem(tela: typeof ENTRAR | typeof TERMOS, origem: string): string {
  return `${tela}?${new URLSearchParams({ origem })}`;
}
