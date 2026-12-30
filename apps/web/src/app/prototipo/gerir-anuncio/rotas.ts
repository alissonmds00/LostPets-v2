export const RAIZ_DO_PROTOTIPO = '/prototipo/gerir-anuncio';

/** Cada tela é um `estado` na consulta, para o protótipo inteiro caber em uma página. */
export const irPara = (estado: string, resto: Record<string, string> = {}): string =>
  `${RAIZ_DO_PROTOTIPO}?${new URLSearchParams({ estado, ...resto })}`;
