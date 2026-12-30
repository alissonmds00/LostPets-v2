// Descartável: dados inventados do protótipo de busca-por-raio. Nada aqui chama a API nem o aparelho.

import type { DetalheDoAnuncio, ItemDaLista, Ponto, Tipo } from '@lost-pets/contracts';

export const RAIOS = [2, 5, 10, 25, 50] as const;
export type Raio = (typeof RAIOS)[number];
export const RAIO_INICIAL: Raio = 10;

/** As três formas públicas da distância (CA-71). Os metros não saem da API. */
export type Distancia = { forma: 'perto' } | { forma: 'km'; km: number } | { forma: 'cidade' };

/** `cidadeUf` só existe quando o ponto veio de um CEP. */
export type PontoDePartida = Ponto & { cidadeUf?: string };

export type FalhaDoAparelho = 'negada' | 'indisponivel' | 'imprecisa' | 'fora-do-brasil';

export interface Busca {
  tipo?: Tipo;
  /** Sem ponto de partida, é o raio de um link compartilhado, que ainda não filtra (CA-73). */
  raio?: Raio;
  ponto?: PontoDePartida;
}

/** O instante das capturas, para "há 2 dias" não mudar com o dia. */
export const AGORA = new Date('2026-12-29T15:00:00Z');

export const RECIFE: PontoDePartida = { latitude: -8.06, longitude: -34.88 };
const RECIFE_PELO_CEP = { ...RECIFE, cidadeUf: 'Recife–PE' };
/** Sertão de Pernambuco, longe de todos os anúncios. */
const AFOGADOS: PontoDePartida = { latitude: -7.75, longitude: -37.64 };

/** Qualquer outro CEP não é encontrado. `falha` simula a queda da rede. */
export const CEPS: Record<string, PontoDePartida | 'falha'> = {
  '50030230': RECIFE_PELO_CEP,
  '56800000': { ...AFOGADOS, cidadeUf: 'Afogados da Ingazeira–PE' },
  '25780000': { latitude: -22.15, longitude: -42.92, cidadeUf: 'São José do Vale do Rio Preto–RJ' },
  '22222222': 'falha',
};

type Anuncio = Omit<DetalheDoAnuncio, 'fotos'> & Ponto & { slug: string; fotos: number; daCidade?: true };

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** Do mais recente para o mais antigo. */
const ANUNCIOS: Anuncio[] = [
  {
    id: id(1), slug: 'bidu', fotos: 2, tipo: 'encontrado', titulo: 'Cachorro de coleira vermelha encontrado na avenida',
    especie: 'cachorro', sexo: 'macho', porte: 'medio', cor: 'Branco com manchas marrons', pontoDeReferencia: 'Em frente ao segundo jardim',
    bairro: 'Pina', cidade: 'Recife', uf: 'PE', latitude: -8.09, longitude: -34.89, dataDoOcorrido: '2026-12-29', publicadoEm: '2026-12-29T12:00:00Z',
    descricao: 'Estava parado no canteiro da avenida à noite. Está bem cuidado e a coleira não tem plaquinha. Fica comigo até a família aparecer.',
  },
  {
    id: id(2), slug: 'luna', fotos: 2, tipo: 'perdido', titulo: 'Luna sumiu do apartamento', especie: 'gato', nome: 'Luna', sexo: 'femea',
    porte: 'pequeno', cor: 'Cinza rajada', bairro: 'Boa Vista', cidade: 'Recife', uf: 'PE', latitude: -8.06, longitude: -34.89,
    dataDoOcorrido: '2026-12-28', publicadoEm: '2026-12-28T20:00:00Z',
    descricao: 'Luna nunca tinha saído de casa. Deve estar escondida em garagem, jardim ou telhado próximo.',
  },
  {
    id: id(3), slug: 'rex', fotos: 4, tipo: 'perdido', titulo: 'Rex fugiu durante os fogos', especie: 'cachorro', nome: 'Rex', sexo: 'macho',
    porte: 'medio', cor: 'Caramelo, peito claro', bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG', latitude: -19.94, longitude: -43.93,
    dataDoOcorrido: '2026-12-28', publicadoEm: '2026-12-28T14:00:00Z',
    descricao: 'Saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha.',
  },
  {
    id: id(4), slug: 'thor', fotos: 2, daCidade: true, tipo: 'perdido', especie: 'cachorro', nome: 'Thor', sexo: 'macho', porte: 'grande',
    titulo: 'Thor, husky de olhos azuis e máscara cinza, sumiu na trilha do parque municipal', cor: 'Branco com máscara cinza',
    bairro: 'Conjunto Habitacional Presidente Castelo Branco', cidade: 'São José do Vale do Rio Preto', uf: 'RJ', latitude: -22.15, longitude: -42.92,
    dataDoOcorrido: '2026-12-17', publicadoEm: '2026-12-27T18:00:00Z',
    descricao: 'Sumiu na trilha durante o passeio da manhã. É dócil e atende pelo nome.',
  },
  {
    id: id(5), slug: 'pretinha', fotos: 2, daCidade: true, tipo: 'encontrado', titulo: 'Cadela preta e mansa, com medo de carro', especie: 'cachorro',
    sexo: 'femea', porte: 'medio', cor: 'Preto, peito branco', bairro: 'Ibura', cidade: 'Recife', uf: 'PE', latitude: -8.05, longitude: -34.88,
    dataDoOcorrido: '2026-12-26', publicadoEm: '2026-12-27T10:00:00Z',
    descricao: 'Estava perto do mercado e se assusta com o barulho dos carros. Já comeu e está em um quintal fechado.',
  },
  {
    id: id(6), slug: 'mel', fotos: 1, tipo: 'doacao', titulo: 'Mel, 2 anos, castrada e vacinada, procura uma casa', especie: 'cachorro',
    nome: 'Mel', sexo: 'femea', porte: 'medio', cor: 'Creme', bairro: 'Piedade', cidade: 'Jaboatão dos Guararapes', uf: 'PE',
    latitude: -8.18, longitude: -34.92, publicadoEm: '2026-12-26T13:00:00Z',
    descricao: 'Mel convive bem com crianças e com outros cães.',
  },
  {
    id: id(7), slug: 'simba', fotos: 2, tipo: 'perdido', titulo: 'Simba não voltou para casa', especie: 'gato', nome: 'Simba', sexo: 'macho',
    porte: 'pequeno', cor: 'Laranja rajado', bairro: 'Casa Caiada', cidade: 'Olinda', uf: 'PE', latitude: -7.98, longitude: -34.84,
    dataDoOcorrido: '2026-12-24', publicadoEm: '2026-12-25T13:00:00Z',
    descricao: 'Costuma voltar antes de anoitecer, e dessa vez não voltou.',
  },
  {
    id: id(8), slug: 'frajola', fotos: 2, tipo: 'encontrado', titulo: 'Gato preto e branco no portão da escola', especie: 'gato',
    cor: 'Preto e branco', bairro: 'Cidade Baixa', cidade: 'Porto Alegre', uf: 'RS', latitude: -30.04, longitude: -51.22,
    dataDoOcorrido: '2026-12-23', publicadoEm: '2026-12-24T13:00:00Z',
    descricao: 'Aparece todas as manhãs no portão da escola e procura as pessoas. Parece ter casa.',
  },
  {
    id: id(9), slug: 'mingau', fotos: 2, tipo: 'doacao', titulo: 'Mingau, gato branco e tranquilo', especie: 'gato', nome: 'Mingau', sexo: 'macho',
    porte: 'pequeno', cor: 'Branco', bairro: 'Santa Tereza', cidade: 'Belo Horizonte', uf: 'MG', latitude: -19.91, longitude: -43.91,
    publicadoEm: '2026-12-22T13:00:00Z', descricao: 'Gosta de janela com sol e se dá bem com outros gatos.',
  },
];

function quilometros(a: Ponto, b: Ponto): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function distanciaDe(a: Anuncio, ponto?: Ponto): Distancia | undefined {
  if (!ponto) return;
  if (a.daCidade) return { forma: 'cidade' };
  const km = quilometros(ponto, a);
  return km < 2 ? { forma: 'perto' } : { forma: 'km', km: Math.round(km) };
}

export type ItemComDistancia = ItemDaLista & { distancia?: Distancia };

const foto = (base: string, slug: string, n: number) => `${base}/seed/${slug}-${n}.jpg`;

/** O que a API responderia: raio só filtra com ponto de partida. */
export function listar(fotos: string, { tipo, raio, ponto }: Busca): ItemComDistancia[] {
  return ANUNCIOS.filter((a) => (!tipo || a.tipo === tipo) && (!raio || !ponto || quilometros(ponto, a) <= raio)).map((a) => ({
    ...a,
    fotoPrincipal: foto(fotos, a.slug, 1),
    distancia: distanciaDe(a, ponto),
  }));
}

export type DetalheComDistancia = DetalheDoAnuncio & { distancia?: Distancia };

export function detalhar(fotos: string, idDoAnuncio: string, ponto?: Ponto): DetalheComDistancia {
  const a = ANUNCIOS.find((anuncio) => anuncio.id === idDoAnuncio) ?? ANUNCIOS[0]!;
  return {
    ...a,
    fotos: Array.from({ length: a.fotos }, (_, i) => foto(fotos, a.slug, i + 1)),
    distancia: distanciaDe(a, ponto),
  };
}

/** Como a tela começa em cada estado do índice. */
export interface Inicio {
  busca?: Busca;
  painel?: boolean;
  aparelho?: 'buscando' | FalhaDoAparelho;
  cep?: { texto: string; situacao: 'digitando' | 'invalido' | 'consultando' | 'nao-encontrado' | 'falha' };
  /** Ainda chegando: na tela, os anúncios desta outra busca. */
  chegandoDe?: Busca;
  falhouALista?: true;
}

const DE_VOCE: Busca = { ponto: RECIFE, raio: 10 };
const DO_CEP: Busca = { ponto: RECIFE_PELO_CEP, raio: 10 };

export const LISTAS = {
  'sem-ponto': ['Sem ponto de partida', {}],
  obtendo: ['Obtendo a localização', { aparelho: 'buscando' }],
  aparelho: ['Ligado pelo aparelho, em 10 km', { busca: DE_VOCE }],
  cep: ['Ligado pelo CEP', { busca: DO_CEP }],
  'cep-cidade-longa': ['Ligado pelo CEP, cidade de nome longo', { busca: { ponto: CEPS['25780000'] as PontoDePartida, raio: 10 } }],
  'raio-com-tipo': ['Raio com tipo', { busca: { ...DE_VOCE, tipo: 'perdido' } }],
  'trocando-raio': ['Trocando de raio', { busca: { ...DE_VOCE, raio: 25 }, chegandoDe: DE_VOCE }],
  'brasil-todo': ['Brasil todo, com as distâncias', { busca: { ponto: RECIFE } }],
  'trocar-local': ['Trocar o local', { busca: DO_CEP, painel: true }],
  'cep-aberto': ['Campo de CEP aberto por escolha', { painel: true }],
  'cep-consultando': ['Consultando o CEP', { painel: true, cep: { texto: '50030-230', situacao: 'consultando' } }],
  'cep-invalido': ['CEP inválido', { painel: true, cep: { texto: '50030', situacao: 'invalido' } }],
  'cep-nao-encontrado': ['CEP não encontrado', { painel: true, cep: { texto: '99999-000', situacao: 'nao-encontrado' } }],
  'cep-falha': ['Falha de rede no CEP', { painel: true, cep: { texto: '22222-222', situacao: 'falha' } }],
  negada: ['Permissão negada', { painel: true, aparelho: 'negada' }],
  indisponivel: ['Localização indisponível', { painel: true, aparelho: 'indisponivel' }],
  imprecisa: ['Margem acima de 2 km', { painel: true, aparelho: 'imprecisa' }],
  'fora-do-brasil': ['Fora do Brasil', { painel: true, aparelho: 'fora-do-brasil' }],
  'vazio-10': ['Raio de 10 km sem anúncios', { busca: { ponto: AFOGADOS, raio: 10 } }],
  'vazio-com-tipo': ['Raio sem anúncios do tipo', { busca: { ...DE_VOCE, tipo: 'doacao' } }],
  'vazio-50': ['Raio de 50 km sem anúncios', { busca: { ponto: AFOGADOS, raio: 50 } }],
  'link-sem-ponto': ['Link com raio, sem ponto de partida', { busca: { raio: 25 } }],
  'falha-da-lista': ['A lista não carregou', { busca: { ...DE_VOCE, tipo: 'encontrado' }, falhouALista: true }],
} satisfies Record<string, [string, Inicio]>;

export const DETALHES = {
  detalhe: ['Com distância', id(1), RECIFE],
  'detalhe-centro-da-cidade': ['No centro da cidade', id(5), RECIFE],
  'detalhe-cidade-longa': ['No centro de cidade com nome longo', id(4), RECIFE],
  'detalhe-sem-ponto': ['Sem ponto de partida', id(1), undefined],
} satisfies Record<string, [string, string, PontoDePartida | undefined]>;
