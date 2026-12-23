import type { Tipo } from './tipos';

export const RAIZ = '/prototipo';

/** Estados que a URL pode forçar com `?estado=`. */
export const ESTADOS = [
  'vazio',
  'erro',
  'endereco-invalido',
  'filtrando',
  'carregando-mais',
  'ver-mais-falhou',
  'abrindo',
  'foto-falhou',
] as const;
export type Estado = (typeof ESTADOS)[number];

export type Consulta = Record<string, string | string[] | undefined>;

export function lerEstado(consulta: Consulta): Estado | undefined {
  return ESTADOS.find((e) => e === consulta.estado);
}

export function urlDaLista(p: { tipo?: Tipo; cursor?: string; estado?: Estado } = {}): string {
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(p)) if (valor) busca.set(chave, valor);
  const texto = busca.toString();
  return texto ? `${RAIZ}?${texto}` : RAIZ;
}

export function urlDoAnuncio(id: string, estado?: Estado): string {
  return `${RAIZ}/anuncios/${id}${estado ? `?estado=${estado}` : ''}`;
}
