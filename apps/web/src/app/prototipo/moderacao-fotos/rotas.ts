export const RAIZ_DO_PROTOTIPO = '/prototipo/moderacao-fotos';

/** Cada tela é um `estado` na consulta, para o protótipo inteiro caber em uma página. */
export const irPara = (estado: string): string => `${RAIZ_DO_PROTOTIPO}?estado=${estado}`;

export const fotoDeExemplo = (nome: string): string => `${RAIZ_DO_PROTOTIPO}/fotos/${nome}.jpg`;
