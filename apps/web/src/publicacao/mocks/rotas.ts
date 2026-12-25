export const RAIZ = '/prototipo';
export const LISTA = `${RAIZ}/lista`;

export const ESTADOS_DE_PUBLICAR = [
  'inicio',
  'limite',
  'nao-abriu',
  'fotos',
  'fotos-preparando',
  'fotos-escolhidas',
  'fotos-cheias',
  'fotos-recusadas',
  'fotos-faltando',
  'pet',
  'pet-invalido',
  'local',
  'local-perto',
  'local-buscando',
  'local-obtido',
  'local-preenchido',
  'local-longe',
  'local-negada',
  'local-indisponivel',
  'local-imprecisa',
  'local-fora-do-brasil',
  'local-cidades-carregando',
  'local-cidades-falha',
  'local-invalido',
  'local-doacao',
  'textos',
  'textos-invalidos',
  'textos-longos',
  'textos-recarregada',
  'conferir',
  'conferir-encontrado',
  'conferir-doacao',
  'conferir-longo',
  'conferir-recarregada',
  'conferir-enviando',
  'conferir-falha',
  'conferir-sem-resposta',
  'conferir-sessao-vencida',
  'conferir-limite',
  'conferir-foto-recusada',
] as const;
export type EstadoDePublicar = (typeof ESTADOS_DE_PUBLICAR)[number];

export const ESTADOS_DE_EDITAR = [
  'conferir',
  'fotos',
  'local',
  'local-trocando',
  'salvando',
  'falha',
  'sem-resposta',
  'saiu-do-ar',
  'encerrado',
  'outra-conta',
  'nao-abriu',
] as const;
export type EstadoDeEditar = (typeof ESTADOS_DE_EDITAR)[number];

export const ESTADOS_DO_ANUNCIO = [
  'recem-publicado',
  'link-copiado',
  'nao-copiou',
  'editado',
  'proprio',
  'longo',
  'visitante',
  'outro-usuario',
  'sem-aceite',
  'nome-longo',
] as const;
export type EstadoDoAnuncio = (typeof ESTADOS_DO_ANUNCIO)[number];

export const ESTADOS_DA_LISTA = ['visitante', 'usuario'] as const;
export type EstadoDaLista = (typeof ESTADOS_DA_LISTA)[number];

export const ESTADOS_DE_ENTRAR = ['para-publicar', 'sessao-vencida'] as const;
export type EstadoDeEntrar = (typeof ESTADOS_DE_ENTRAR)[number];

export const ESTADOS_DOS_TERMOS = ['versao-nova', 'primeiro-acesso'] as const;
export type EstadoDosTermos = (typeof ESTADOS_DOS_TERMOS)[number];

/** O estado pedido em `?estado=`; se não existir, o primeiro da lista. */
export function lerEstado<T extends string>(opcoes: readonly [T, ...T[]], valor: string | string[] | undefined): T {
  return opcoes.find((opcao) => opcao === valor) ?? opcoes[0];
}

export const urlDePublicar = (estado: EstadoDePublicar = 'inicio') => `${RAIZ}/publicar?estado=${estado}`;
export const urlDeEditar = (estado: EstadoDeEditar = 'conferir') => `${RAIZ}/editar?estado=${estado}`;
export const urlDoAnuncio = (estado: EstadoDoAnuncio = 'visitante') => `${RAIZ}/anuncio?estado=${estado}`;
export const urlDaLista = (estado: EstadoDaLista = 'visitante') => `${LISTA}?estado=${estado}`;
export const urlDeEntrar = (estado: EstadoDeEntrar = 'para-publicar') => `${RAIZ}/entrar?estado=${estado}`;
export const urlDosTermos = (estado: EstadoDosTermos = 'versao-nova') => `${RAIZ}/termos?estado=${estado}`;
export const TEXTO_DOS_TERMOS = `${RAIZ}/termos/texto`;
