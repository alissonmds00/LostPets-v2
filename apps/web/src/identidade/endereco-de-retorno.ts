import { RAIZ } from '@/anuncios/rotas';
import { ENTRAR, TERMOS } from './rotas';

/** Qualquer endereço serve: só interessa se o recebido sai dele. */
const SITE = 'http://site.invalid';

/** Para onde levar a pessoa: a origem recebida, se for uma página do site, ou a lista (CA-30). */
export function enderecoDeRetorno(recebido: string | undefined): string {
  if (!recebido?.startsWith('/') || !URL.canParse(recebido, SITE)) return RAIZ;
  const { origin, pathname, search, hash } = new URL(recebido, SITE);
  // `/.//outro.exemplo` fica no site ao ser lido, mas vira `//outro.exemplo` depois de normalizado.
  if (origin !== SITE || pathname.startsWith('//')) return RAIZ;
  // Telas de passagem, que mandariam a pessoa de volta a si mesmas.
  if (pathname === ENTRAR || pathname === TERMOS) return RAIZ;
  return pathname + search + hash;
}
