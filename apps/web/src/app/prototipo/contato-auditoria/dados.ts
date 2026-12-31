// Descartável: dados inventados do protótipo de contato-auditoria. Nada aqui chama a API.

import type { DetalheDoAnuncio, ItemDosProprios, Tipo } from '@lost-pets/contracts';
import { fotoDeExemplo } from './rotas';

/** O instante das telas: 31 de dezembro de 2026, ao meio-dia em Brasília. */
export const AGORA = new Date('2026-12-31T15:00:00Z');

export interface Contato {
  nome: string;
  whatsapp: string;
}

/** O que vem de "Listar quem pediu". Sem `primeiroNome`, a conta foi excluída. */
export interface Pedido {
  primeiroNome?: string;
  pedidoEm: string;
}

export const linkDoAnuncio = (id: string): string => `https://lostpets.example/anuncios/${id}`;

/** Anúncios de outras pessoas, um de cada tipo. */
export const ANUNCIOS: Record<Tipo, DetalheDoAnuncio> = {
  perdido: {
    id: 'a1', tipo: 'perdido', titulo: 'Rex fugiu durante os fogos na Savassi', especie: 'cachorro',
    nome: 'Rex', sexo: 'macho', porte: 'medio', cor: 'Caramelo, peito claro',
    bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG', pontoDeReferencia: 'Perto da praça da Savassi',
    dataDoOcorrido: '2026-12-29', publicadoEm: '2026-12-29T23:40:00Z',
    fotos: [1, 2, 3, 4].map((n) => fotoDeExemplo(`rex-${n}`)),
    descricao: 'Saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha.\n\nÉ dócil, mas pode correr se for perseguido.',
  },
  encontrado: {
    id: 'a2', tipo: 'encontrado', titulo: 'Cachorra preta de peito branco no Santo Antônio', especie: 'cachorro',
    sexo: 'femea', porte: 'medio', cor: 'Preta, peito branco',
    bairro: 'Santo Antônio', cidade: 'Belo Horizonte', uf: 'MG',
    dataDoOcorrido: '2026-12-28', publicadoEm: '2026-12-28T14:10:00Z',
    fotos: [1, 2].map((n) => fotoDeExemplo(`pretinha-${n}`)),
    descricao: 'Estava sozinha na porta da padaria, sem coleira. Está comigo, comendo bem e em segurança.',
  },
  doacao: {
    id: 'a3', tipo: 'doacao', titulo: 'Ninhada de cinco filhotes, vacinados e vermifugados', especie: 'cachorro',
    porte: 'medio', cor: 'Caramelo e preto',
    bairro: 'Eldorado', cidade: 'Contagem', uf: 'MG', publicadoEm: '2026-12-18T15:00:00Z',
    fotos: [1, 2].map((n) => fotoDeExemplo(`filhotes-${n}`)),
    descricao: 'Nasceram em outubro e já comem ração. São três machos e duas fêmeas.\n\nA entrega é em Contagem.',
  },
};

/** Todos com o DDD 00, que não existe. */
export const CONTATOS: Record<Tipo, Contato> = {
  perdido: { nome: 'Marina', whatsapp: '+5500900000101' },
  encontrado: { nome: 'Carlos, da padaria', whatsapp: '+5500900000102' },
  doacao: { nome: 'Dona Lúcia', whatsapp: '+5500900000103' },
};

/** 60 caracteres, o máximo que a publicação aceita. */
export const CONTATO_COMPRIDO: Contato = {
  nome: 'Maria Aparecida, avó do Pedro, da portaria do bloco C, noite',
  whatsapp: '+5500900000104',
};

const item = (
  id: string, foto: string, tipo: Tipo, titulo: string, cidade: string, publicado: string,
  resto: Partial<ItemDosProprios> = {},
): ItemDosProprios => ({
  id, tipo, titulo, cidade, uf: 'MG', especie: 'cachorro',
  fotoPrincipal: fotoDeExemplo(foto), publicadoEm: `${publicado}T15:00:00Z`,
  estado: 'ativo', podeEditar: true, podeEncerrar: true, ...resto,
});

const FORA_DO_AR = { podeEditar: false, podeEncerrar: false } as const;

/** Os de quem está na conta, com zero, um e vários pedidos, dentro e fora do ar. */
export const MEUS_ANUNCIOS: ItemDosProprios[] = [
  item('a1', 'rex-1', 'perdido', 'Rex fugiu durante os fogos na Savassi', 'Belo Horizonte', '2026-12-29'),
  item('m2', 'zeca-1', 'encontrado', 'Cachorro idoso na praça da matriz', 'Santa Luzia', '2026-12-27'),
  item('m3', 'filhotes-1', 'doacao', 'Ninhada de cinco filhotes, vacinados e vermifugados', 'Contagem', '2026-12-18'),
  item('m4', 'mel-1', 'encontrado', 'Cachorra caramelo na entrada do mercado', 'Sabará', '2026-12-30', {
    estado: 'em_analise',
  }),
  item('m5', 'luna-1', 'perdido', 'Luna sumiu do apartamento', 'Belo Horizonte', '2026-12-09', {
    estado: 'encerrado', desfecho: 'reencontrado', encerradoEm: '2026-12-12T15:00:00Z', ...FORA_DO_AR,
  }),
  item('m6', 'calo-1', 'perdido', 'Calopsita amarela voou da varanda', 'Belo Horizonte', '2026-09-14', {
    estado: 'expirado', ...FORA_DO_AR,
  }),
];

/** O que vem de "Contar os pedidos": a quantidade por anúncio. */
export const CONTAGEM: Record<string, number> = { a1: 3, m2: 1, m3: 24, m4: 0, m5: 12, m6: 0 };

const pedidos = (linhas: [nome: string | undefined, em: string][]): Pedido[] =>
  linhas.map(([primeiroNome, pedidoEm]) => ({ primeiroNome, pedidoEm }));

export const PEDIDOS: Record<Tipo, Pedido[]> = {
  perdido: pedidos([
    ['Joana', '2026-12-31T13:20:00Z'],
    ['Rodrigo', '2026-12-30T22:05:00Z'],
    ['Bia', '2026-12-30T11:48:00Z'],
  ]),
  encontrado: pedidos([['Fernanda', '2026-12-29T18:30:00Z']]),
  doacao: pedidos([
    ['Sofia', '2026-12-31T12:02:00Z'], ['Marcelo', '2026-12-31T01:15:00Z'], ['Tainá', '2026-12-30T19:40:00Z'],
    ['Paulo', '2026-12-30T14:22:00Z'], [undefined, '2026-12-29T21:10:00Z'], ['Helena', '2026-12-29T16:33:00Z'],
    ['João', '2026-12-28T23:51:00Z'], ['Camila', '2026-12-28T13:05:00Z'], ['Wellington', '2026-12-27T20:18:00Z'],
    ['Ana', '2026-12-27T12:44:00Z'], ['Ana', '2026-12-26T17:09:00Z'], ['Igor', '2026-12-26T10:30:00Z'],
    ['Priscila', '2026-12-25T22:27:00Z'], ['Davi', '2026-12-24T15:12:00Z'], [undefined, '2026-12-23T18:55:00Z'],
    ['Letícia', '2026-12-23T11:36:00Z'], ['Mariana', '2026-12-22T21:02:00Z'], ['Otávio', '2026-12-21T19:47:00Z'],
    ['Renata', '2026-12-21T13:08:00Z'], ['Caio', '2026-12-20T20:41:00Z'], ['Luísa', '2026-12-20T14:19:00Z'],
    ['Vítor', '2026-12-19T23:03:00Z'], ['Débora', '2026-12-19T12:25:00Z'], ['Samuel', '2026-12-18T18:50:00Z'],
  ]),
};

/** Os de uma conta que mudou o nome para uma palavra só, longa, e um pedido do ano anterior. */
export const PEDIDOS_COMPRIDOS = pedidos([
  ['Mariaaparecidadosanjosdaconceição', '2026-12-30T13:20:00Z'],
  ['Maximiliano', '2026-12-02T22:05:00Z'],
  ['Zé', '2025-11-28T11:48:00Z'],
]);
