// Descartável: dados inventados do protótipo de moderacao-fotos. Nada aqui chama a API. As fotos "cobertas" e "retidas"
// são ilustrações comuns do seed.

import type { DetalheDoAnuncio, ItemDosProprios, ProprioAnuncio, Tipo } from '@lost-pets/contracts';
import { fotoDeExemplo } from './rotas';

/** O instante das telas: 31 de dezembro de 2026, ao meio-dia em Brasília. */
export const AGORA = new Date('2026-12-31T15:00:00Z');

/** O que a lista e o detalhe passam a dizer de cada foto. */
export interface FotoPublica {
  url: string;
  coberta: boolean;
}

export type AnuncioPublico = Omit<DetalheDoAnuncio, 'fotos'> & { fotos: FotoPublica[] };

const fotos = (nomes: string[], cobertas: number[] = []): FotoPublica[] =>
  nomes.map((nome, i) => ({ url: fotoDeExemplo(nome), coberta: cobertas.includes(i) }));

/** Encontrado com um ferimento: o caso que a cobertura atende. */
export const PRINCIPAL_COBERTA: AnuncioPublico = {
  id: 'p1', tipo: 'encontrado', titulo: 'Cachorra preta com a pata machucada na Afonso Pena', especie: 'cachorro',
  sexo: 'femea', porte: 'medio', cor: 'Preta, peito branco',
  bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG', pontoDeReferencia: 'Em frente ao parque municipal',
  dataDoOcorrido: '2026-12-30', publicadoEm: '2026-12-30T22:10:00Z',
  fotos: fotos(['pretinha-1', 'pretinha-2'], [0]),
  descricao: 'Foi atropelada e está com a pata da frente ferida. Levei à clínica, já foi medicada e está comigo.\n\nNão tinha coleira. Atende quando chamam de Preta.',
};

export const SEGUNDA_COBERTA: AnuncioPublico = {
  id: 'p2', tipo: 'perdido', titulo: 'Rex fugiu durante os fogos na Savassi', especie: 'cachorro',
  nome: 'Rex', sexo: 'macho', porte: 'medio', cor: 'Caramelo, peito claro',
  bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG', pontoDeReferencia: 'Perto da praça da Savassi',
  dataDoOcorrido: '2026-12-29', publicadoEm: '2026-12-29T23:40:00Z',
  fotos: fotos(['rex-1', 'rex-2', 'rex-3', 'rex-4'], [1]),
  descricao: 'Saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha.\n\nA segunda foto mostra a cicatriz que ele tem na barriga, de uma cirurgia recente.',
};

export const UMA_FOTO_COBERTA: AnuncioPublico = {
  ...PRINCIPAL_COBERTA, id: 'p3', fotos: fotos(['pretinha-1'], [0]),
};

const naLista = (
  id: string, tipo: Tipo, titulo: string, foto: string, bairro: string, cidade: string, dia: string, coberta = false,
): AnuncioPublico => ({
  id, tipo, titulo, especie: 'cachorro', bairro, cidade, uf: 'MG', descricao: '', fotos: fotos([foto], coberta ? [0] : []),
  publicadoEm: `${dia}T15:00:00Z`, ...(tipo !== 'doacao' && { dataDoOcorrido: dia }),
});

export const LISTA: AnuncioPublico[] = [
  PRINCIPAL_COBERTA,
  SEGUNDA_COBERTA,
  { ...naLista('l3', 'perdido', 'Simba voltou ferido e sumiu de novo, tem um corte na orelha direita', 'simba-1', 'Padre Eustáquio', 'Belo Horizonte', '2026-12-28', true), especie: 'gato' },
  naLista('l4', 'doacao', 'Ninhada de cinco filhotes, vacinados e vermifugados', 'filhotes-1', 'Eldorado', 'Contagem', '2026-12-18'),
  { ...naLista('l5', 'encontrado', 'Gata rajada no estacionamento do hospital', 'malhada-1', 'Santa Efigênia', 'Belo Horizonte', '2026-12-27'), especie: 'gato' },
  naLista('l6', 'encontrado', 'Cachorro idoso na praça da matriz', 'zeca-1', 'Centro', 'Santa Luzia', '2026-12-27'),
];

const FORA_DO_AR = { podeEditar: false, podeEncerrar: false } as const;

const meu = (
  id: string, foto: string, tipo: Tipo, titulo: string, cidade: string, publicado: string,
  resto: Partial<ItemDosProprios> = {},
): ItemDosProprios => ({
  id, tipo, titulo, cidade, uf: 'MG', especie: 'cachorro', fotoPrincipal: fotoDeExemplo(foto),
  publicadoEm: `${publicado}T14:20:00Z`, estado: 'ativo', podeEditar: true, podeEncerrar: true, ...resto,
});

/** O primeiro está em verificação, o segundo tem foto retida e o terceiro está atrasado: a linha é a mesma (CA-107). */
export const MEUS_ANUNCIOS: ItemDosProprios[] = [
  meu('m1', 'mel-1', 'encontrado', 'Cachorra caramelo na entrada do mercado', 'Sabará', '2026-12-31', { estado: 'em_analise' }),
  meu('m2', 'bidu-1', 'perdido', 'Bidu sumiu na festa da rua, usa coleira vermelha e atende pelo nome', 'Ribeirão das Neves', '2026-12-31', { estado: 'em_analise' }),
  meu('m3', 'choco-1', 'doacao', 'Choco procura uma casa com quintal', 'Contagem', '2026-12-30', { estado: 'em_analise' }),
  meu('p1', 'pretinha-1', 'encontrado', PRINCIPAL_COBERTA.titulo, 'Belo Horizonte', '2026-12-30'),
  meu('m5', 'thor-1', 'perdido', 'Thor escapou do banho e tosa', 'Belo Horizonte', '2026-12-22', { estado: 'suspenso', ...FORA_DO_AR }),
  meu('m6', 'luna-1', 'perdido', 'Luna sumiu do apartamento', 'Belo Horizonte', '2026-12-09', {
    estado: 'encerrado', desfecho: 'reencontrado', encerradoEm: '2026-12-12T15:00:00Z', ...FORA_DO_AR,
  }),
];

export const PEDIDOS: Record<string, number> = { m1: 0, m2: 0, m3: 0, p1: 2, m5: 1, m6: 12 };

/** O que a edição abre. O WhatsApp é inventado, mas com um DDD que o formulário aceita. */
export const A_EDITAR: ProprioAnuncio = {
  id: 'm2', tipo: 'perdido', titulo: 'Bidu sumiu na festa da rua, usa coleira vermelha e atende pelo nome', especie: 'cachorro',
  nome: 'Bidu', sexo: 'macho', porte: 'medio', cor: 'Branco e marrom',
  bairro: 'Justinópolis', cidade: 'Ribeirão das Neves', uf: 'MG',
  dataDoOcorrido: '2026-12-30', publicadoEm: '2026-12-31T14:20:00Z',
  descricao: 'Saiu pelo portão durante a festa. É manso e está acostumado com crianças.',
  fotos: [
    { id: 'f1', url: fotoDeExemplo('bidu-1') },
    { id: 'f2', url: fotoDeExemplo('bidu-2') },
  ],
  contato: { nome: 'Marina', whatsapp: '+5531900000000' },
  estado: 'em_analise', podeEditar: true, origemDoPonto: 'cep',
};

export type Resultado = 'pendente' | 'aprovada' | 'coberta' | 'retida';

export interface ItemDaFila {
  id: string;
  tipo: Tipo;
  titulo: string;
  descricao: string;
  nome?: string;
  cor?: string;
  local: string;
  pontoDeReferencia?: string;
  fotos: { url: string; resultado: Resultado }[];
  motivo: 'retida' | 'atrasada';
  emAnaliseDesde: string;
}

const analisadas = (...lista: [nome: string, resultado: Resultado][]) =>
  lista.map(([nome, resultado]) => ({ url: fotoDeExemplo(nome), resultado }));

export const RETIDO: ItemDaFila = {
  id: 'q1', tipo: 'perdido', titulo: 'Bidu sumiu na festa da rua, usa coleira vermelha e atende pelo nome',
  descricao: 'Saiu pelo portão durante a festa. É manso e está acostumado com crianças.',
  nome: 'Bidu', cor: 'Branco e marrom', local: 'Justinópolis, Ribeirão das Neves, MG',
  fotos: analisadas(['bidu-1', 'aprovada'], ['bidu-2', 'retida']),
  motivo: 'retida', emAnaliseDesde: '2026-12-31T11:50:00Z',
};

export const ATRASADO: ItemDaFila = {
  id: 'q2', tipo: 'doacao', titulo: 'Choco procura uma casa com quintal',
  descricao: 'Tem 3 anos, é castrado e vacinado. Vai com a caminha e a ração do mês.',
  nome: 'Choco', cor: 'Marrom', local: 'Eldorado, Contagem, MG',
  fotos: analisadas(['choco-1', 'pendente'], ['choco-2', 'pendente']),
  motivo: 'atrasada', emAnaliseDesde: '2026-12-31T14:35:00Z',
};

/** Cinco fotos e os textos no limite do contrato. */
export const COMPRIDO: ItemDaFila = {
  id: 'q3', tipo: 'encontrado', titulo: 'Cachorro caramelo ferido na rodovia, perto do posto, com coleira azul e plaquinha',
  descricao: 'Encontrei este cachorro na manhã de terça-feira, no acostamento da rodovia, pouco depois do posto de combustível e antes da entrada do bairro. Ele estava deitado, com um corte na pata de trás, e não conseguia se levantar sozinho. Um caminhoneiro me ajudou a colocá-lo no carro.\n\nLevei à clínica veterinária do bairro, onde limparam o corte e deram um antibiótico. A veterinária acha que ele tem entre 4 e 6 anos e disse que a pata não está quebrada. Ele não tem chip. A coleira é azul, de náilon, com uma plaquinha de metal tão gasta que não dá para ler o nome nem o telefone.\n\nDesde então está na minha garagem, com água, comida e uma coberta. Come bem, é muito dócil e fica agitado quando passa moto. Responde quando alguém assobia e senta quando mando, então acredito que tenha sido criado dentro de casa. As duas primeiras fotos são do dia em que o encontrei; as outras três são de hoje de manhã, depois do banho.',
  cor: 'Caramelo, com o peito e as patas da frente mais claros', local: 'Conjunto Habitacional Presidente Castelo Branco, Conselheiro Lafaiete, MG',
  pontoDeReferencia: 'Acostamento da rodovia, sentido Belo Horizonte, entre o posto de combustível e a entrada do conjunto habitacional',
  fotos: analisadas(['rex-1', 'retida'], ['rex-2', 'coberta'], ['rex-3', 'aprovada'], ['rex-4', 'aprovada'], ['rex-5', 'pendente']),
  motivo: 'retida', emAnaliseDesde: '2026-12-29T13:05:00Z',
};

/** As fotos foram trocadas enquanto a fila estava aberta. */
export const RETIDO_COM_OUTRAS_FOTOS: ItemDaFila = {
  ...RETIDO, fotos: analisadas(['bidu-2', 'retida'], ['pipoca-1', 'pendente']),
};

const RESTANTES: [foto: string, tipo: Tipo, titulo: string, local: string, motivo: ItemDaFila['motivo'], desde: string][] = [
  ['tigre-1', 'perdido', 'Tigre fugiu na virada do turno da portaria', 'Buritis, Belo Horizonte, MG', 'retida', '2026-12-29T19:30:00Z'],
  ['nina-1', 'encontrado', 'Gata siamesa na garagem do prédio', 'Funcionários, Belo Horizonte, MG', 'retida', '2026-12-30T10:12:00Z'],
  ['bento-1', 'perdido', 'Bento sumiu no sítio do avô', 'Centro, Brumadinho, MG', 'atrasada', '2026-12-30T12:48:00Z'],
  ['jade-1', 'doacao', 'Jade, gata castrada, para apartamento telado', 'Castelo, Belo Horizonte, MG', 'atrasada', '2026-12-30T13:02:00Z'],
  ['kiwi-1', 'encontrado', 'Cachorro marrom com corda no pescoço', 'Industrial, Contagem, MG', 'retida', '2026-12-30T15:20:00Z'],
  ['sombra-1', 'perdido', 'Sombra saiu pela janela da cozinha', 'Floresta, Belo Horizonte, MG', 'atrasada', '2026-12-30T16:41:00Z'],
  ['amora-1', 'doacao', 'Amora precisa de um lar até o fim do mês', 'Centro, Nova Lima, MG', 'retida', '2026-12-30T17:55:00Z'],
  ['bolinha-1', 'perdido', 'Coelho cinza fugiu do quintal', 'Alípio de Melo, Belo Horizonte, MG', 'atrasada', '2026-12-30T18:30:00Z'],
  ['calo-1', 'perdido', 'Calopsita amarela voou da varanda', 'Cidade Nova, Belo Horizonte, MG', 'atrasada', '2026-12-30T19:14:00Z'],
  ['frajola-1', 'encontrado', 'Gato preto e branco na escola', 'Betânia, Belo Horizonte, MG', 'retida', '2026-12-30T20:09:00Z'],
  ['fumaca-1', 'perdido', 'Fumaça não voltou desde o Natal', 'Lourdes, Belo Horizonte, MG', 'atrasada', '2026-12-30T21:36:00Z'],
  ['mingau-1', 'doacao', 'Mingau, branco de olhos azuis', 'Centro, Betim, MG', 'retida', '2026-12-30T22:47:00Z'],
  ['pipoca-1', 'encontrado', 'Filhote malhado na feira de domingo', 'Venda Nova, Belo Horizonte, MG', 'atrasada', '2026-12-31T00:25:00Z'],
  ['simba-2', 'perdido', 'Simba sumiu no Prado', 'Prado, Belo Horizonte, MG', 'retida', '2026-12-31T01:58:00Z'],
  ['thor-2', 'perdido', 'Thor escapou do banho e tosa', 'Gutierrez, Belo Horizonte, MG', 'atrasada', '2026-12-31T03:17:00Z'],
  ['malhada-2', 'encontrado', 'Gata rajada com filhotes no lote vago', 'Citrolândia, Betim, MG', 'retida', '2026-12-31T08:40:00Z'],
  ['luna-2', 'perdido', 'Luna sumiu do apartamento', 'Sion, Belo Horizonte, MG', 'atrasada', '2026-12-31T09:22:00Z'],
  ['frajola-2', 'doacao', 'Frajola, adulto e tranquilo', 'Centro, Sabará, MG', 'retida', '2026-12-31T10:31:00Z'],
  ['filhotes-2', 'doacao', 'Dois irmãos para adoção conjunta', 'Centro, Ibirité, MG', 'atrasada', '2026-12-31T11:05:00Z'],
];

/** 22 anúncios, do que espera há mais tempo ao mais recente: a primeira parte traz 20. */
export const FILA: ItemDaFila[] = [
  COMPRIDO,
  ...RESTANTES.map(([foto, tipo, titulo, local, motivo, emAnaliseDesde], i): ItemDaFila => ({
    id: `r${i}`, tipo, titulo, local, motivo, emAnaliseDesde, descricao: 'Mais detalhes com quem anunciou.',
    fotos: analisadas([foto, motivo === 'retida' ? 'retida' : 'pendente']),
  })),
  RETIDO,
  ATRASADO,
];

export const FILA_CURTA: ItemDaFila[] = [COMPRIDO, RETIDO, ATRASADO];
