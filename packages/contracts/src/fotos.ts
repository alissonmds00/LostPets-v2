import { z } from 'zod';

export const MAXIMO_DE_FOTOS = 5;

/** O navegador reduz cada foto a isto antes de enviar, e a API recria a que chega no mesmo limite (CA-44). */
export const MAIOR_LADO_DA_FOTO_EM_PIXELS = 1200;

/** Para o JSON dos dados e os separadores das partes: os textos no limite não chegam à metade disto. */
export const MAXIMO_DOS_DADOS_EM_BYTES = 100 * 1024;

/** O que cabe no envio inteiro, dado o tamanho máximo de cada foto. Acima disso, 413. */
export const maximoDoEnvio = (maximoDaFoto: number): number => MAXIMO_DE_FOTOS * maximoDaFoto + MAXIMO_DOS_DADOS_EM_BYTES;

/** Por que uma foto não serve: não é JPEG, PNG nem WebP; tem bytes ou pixels demais; ou não abre inteira. */
export const motivoDaFotoSchema = z.enum(['formato', 'tamanho', 'ilegivel']);

export type MotivoDaFoto = z.infer<typeof motivoDaFotoSchema>;

/** Quantos bytes do começo do arquivo `ehFormatoAceito` precisa ver. */
export const BYTES_DA_ASSINATURA = 12;

/** JPEG, PNG ou WebP, pela assinatura no começo do arquivo: o nome e o tipo declarado não contam. */
export function ehFormatoAceito(arquivo: Uint8Array): boolean {
  const comeco = String.fromCharCode(...arquivo.subarray(0, BYTES_DA_ASSINATURA));
  return /^(?:\xff\xd8\xff|\x89PNG\r\n|RIFF[^]{4}WEBP)/.test(comeco);
}
