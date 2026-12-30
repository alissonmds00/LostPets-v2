// Descartável: dados inventados do protótipo de gerir-anuncio. Nada aqui chama a API.

import type { DetalheDoAnuncio, Especie, ProprioAnuncio, Tipo } from '@lost-pets/contracts';

export type Estado = ProprioAnuncio['estado'];
export type Desfecho = 'reencontrado' | 'adotado' | 'outro';

/** O que a lista dos próprios anúncios traz de cada um: sem bairro, contato nem coordenada (CA-75, CA-76). */
export interface MeuAnuncio {
  id: string;
  tipo: Tipo;
  titulo: string;
  especie: Especie;
  fotoPrincipal: string;
  cidade: string;
  uf: string;
  publicadoEm: string;
  estado: Estado;
  desfecho?: Desfecho;
  encerradoEm?: string;
}

export const ROTULO_DO_ESTADO: Record<Estado, string> = {
  ativo: 'Ativo',
  em_analise: 'Em análise',
  encerrado: 'Encerrado',
  expirado: 'Expirado',
  suspenso: 'Suspenso',
};

export const ROTULO_DO_DESFECHO: Record<Desfecho, string> = {
  reencontrado: 'Reencontrado',
  adotado: 'Adotado',
  outro: 'Outro',
};

const OUTRO = ['outro', 'Qualquer outro motivo. Você não precisa explicar.'] as const;

/** Os desfechos que cada tipo aceita, com o sentido de cada um naquele tipo. */
export const DESFECHOS_DO_TIPO: Record<Tipo, (readonly [Desfecho, string])[]> = {
  perdido: [['reencontrado', 'O pet voltou para casa.'], OUTRO],
  encontrado: [['reencontrado', 'O pet voltou para o dono.'], ['adotado', 'O pet ficou com uma nova família.'], OUTRO],
  doacao: [['adotado', 'O pet foi adotado. Se é uma ninhada, todos os filhotes foram.'], OUTRO],
};

/** O instante das capturas. */
export const AGORA = '2026-12-29T15:00:00Z';

/** "27 de dezembro", no fuso de Brasília. O ano entra quando não é o corrente. */
export function diaDeBrasilia(instante: string): string {
  const ano = (data: Date) => new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(data);
  const data = new Date(instante);
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: ano(data) === ano(new Date(AGORA)) ? undefined : 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(data);
}

/** O caractere invisível depois do traço impede que a UF fique sozinha na linha de baixo. */
export const cidadeComUf = ({ cidade, uf }: Pick<MeuAnuncio, 'cidade' | 'uf'>): string => `${cidade}–\u2060${uf}`;

type Linha = [
  slug: string, especie: Especie, tipo: Tipo, titulo: string, cidade: string, uf: string, publicadoEm: string,
  estado: Estado, desfecho?: Desfecho, encerradoEm?: string,
];

/** De uma voluntária que resgata e doa. Do mais recente para o mais antigo, com os cinco estados no começo. */
const LINHAS: Linha[] = [
  ['rex', 'cachorro', 'perdido', 'Rex fugiu durante os fogos na Savassi', 'Belo Horizonte', 'MG', '2026-12-27', 'ativo'],
  ['pretinha', 'cachorro', 'encontrado', 'Cachorra preta de peito branco no Santo Antônio', 'Belo Horizonte', 'MG', '2026-12-22', 'em_analise'],
  ['filhotes', 'cachorro', 'doacao', 'Ninhada de cinco filhotes, vacinados e vermifugados', 'Contagem', 'MG', '2026-12-18', 'ativo'],
  ['luna', 'gato', 'perdido', 'Luna sumiu do apartamento', 'Belo Horizonte', 'MG', '2026-12-09', 'encerrado', 'reencontrado', '2026-12-12'],
  ['bidu', 'cachorro', 'encontrado', 'Cachorro de coleira vermelha encontrado na avenida', 'Nova Lima', 'MG', '2026-11-30', 'encerrado', 'adotado', '2026-12-20'],
  ['calo', 'outro', 'perdido', 'Calopsita amarela voou da varanda', 'Belo Horizonte', 'MG', '2026-09-14', 'expirado'],
  ['simba', 'gato', 'doacao', 'Simba, castrado, para casa sem outros gatos', 'Betim', 'MG', '2026-08-02', 'suspenso'],
  ['nina', 'gato', 'perdido', 'Nina, siamesa, fugiu pela janela', 'Contagem', 'MG', '2025-12-03', 'encerrado', 'outro', '2025-12-19'],
  ['mel', 'cachorro', 'doacao', 'Mel, porte médio, boa com crianças', 'Belo Horizonte', 'MG', '2025-11-21', 'encerrado', 'adotado', '2025-12-01'],
  ['frajola', 'gato', 'encontrado', 'Gato preto e branco no portão da escola', 'Sabará', 'MG', '2025-11-08', 'encerrado', 'reencontrado', '2025-11-10'],
  ['mingau', 'gato', 'doacao', 'Mingau procura um lar tranquilo', 'Betim', 'MG', '2025-10-30', 'encerrado', 'adotado', '2025-11-15'],
  ['choco', 'cachorro', 'encontrado', 'Cachorro marrom no posto da rodovia', 'Nova Lima', 'MG', '2025-10-17', 'expirado'],
  ['amora', 'gato', 'doacao', 'Amora, tricolor, resgatada e já vacinada', 'Contagem', 'MG', '2025-10-02', 'encerrado', 'adotado', '2025-10-19'],
  ['tigre', 'cachorro', 'perdido', 'Tigre escapou no passeio da manhã', 'Belo Horizonte', 'MG', '2025-09-25', 'encerrado', 'reencontrado', '2025-09-28'],
  ['pipoca', 'cachorro', 'doacao', 'Pipoca, castrada, se dá bem com gatos', 'Sabará', 'MG', '2025-09-11', 'encerrado', 'adotado', '2025-10-05'],
  ['malhada', 'gato', 'doacao', 'Malhada e o irmão, para adoção juntos', 'Betim', 'MG', '2025-08-29', 'encerrado', 'outro', '2025-09-20'],
  ['zeca', 'cachorro', 'encontrado', 'Cachorro idoso na praça da matriz', 'Santa Luzia', 'MG', '2025-08-13', 'encerrado', 'reencontrado', '2025-08-14'],
  ['jade', 'gato', 'doacao', 'Jade, rajada clara, para casa telada', 'Belo Horizonte', 'MG', '2025-07-30', 'encerrado', 'adotado', '2025-08-22'],
  ['bolinha', 'outro', 'doacao', 'Bolinha, coelho cinza, muito calmo', 'Contagem', 'MG', '2025-07-18', 'expirado'],
  ['thor', 'cachorro', 'encontrado', 'Husky de olhos azuis perto do parque', 'Nova Lima', 'MG', '2025-07-04', 'encerrado', 'reencontrado', '2025-07-06'],
  ['mel', 'cachorro', 'encontrado', 'Cachorra caramelo na entrada do mercado', 'Sabará', 'MG', '2025-06-20', 'encerrado', 'adotado', '2025-07-12'],
  ['mingau', 'gato', 'encontrado', 'Gato branco dentro do estacionamento', 'Belo Horizonte', 'MG', '2025-06-05', 'encerrado', 'reencontrado', '2025-06-09'],
  ['filhotes', 'cachorro', 'doacao', 'Três filhotes de porte médio', 'Betim', 'MG', '2025-05-22', 'encerrado', 'adotado', '2025-06-30'],
  ['tigre', 'cachorro', 'doacao', 'Cachorro tigrado, dois anos, castrado', 'Contagem', 'MG', '2025-05-10', 'expirado'],
];

const COMPRIDAS: Linha[] = [
  ['thor', 'cachorro', 'perdido', 'Thor, husky de olhos azuis e máscara cinza, sumiu na trilha do parque municipal', 'São José do Vale do Rio Preto', 'RJ', '2026-12-26', 'ativo'],
  ['pretinha', 'cachorro', 'encontrado', 'Cachorra preta de peito branco, muito assustada, no estacionamento do hospital', 'Vila Bela da Santíssima Trindade', 'MT', '2026-12-20', 'em_analise'],
  ['sem-foto', 'outro', 'doacao', 'Porquinhosdaíndiaprecisamdeumacasajuntosporquesãoinseparáveis', 'São Sebastião da Vargem Alegre', 'MG', '2025-10-11', 'encerrado', 'adotado', '2025-11-30'],
  ['calo', 'outro', 'perdido', 'Calopsita amarela de crista alta, muito mansa, voou da varanda do sétimo andar', 'Santo Antônio do Descoberto', 'GO', '2025-09-14', 'expirado'],
  ['simba', 'gato', 'doacao', 'Simba, castrado e vacinado, procura uma casa telada e sem outros gatos adultos', 'Governador Celso Ramos', 'SC', '2025-08-02', 'suspenso'],
];

function montar(linhas: Linha[], prefixo: string) {
  return (fotos: string): MeuAnuncio[] =>
    linhas.map(([slug, especie, tipo, titulo, cidade, uf, publicado, estado, desfecho, encerrado], i) => ({
      id: `${prefixo}${i + 1}`, especie, tipo, titulo, cidade, uf, estado, desfecho,
      fotoPrincipal: `${fotos}/seed/${slug}-1.jpg`,
      publicadoEm: `${publicado}T15:00:00Z`,
      encerradoEm: encerrado && `${encerrado}T15:00:00Z`,
    }));
}

export const meusAnuncios = montar(LINHAS, 'a');
export const anunciosCompridos = montar(COMPRIDAS, 'c');

export function acharAnuncio(fotos: string, id: string): MeuAnuncio | undefined {
  return [...meusAnuncios(fotos), ...anunciosCompridos(fotos)].find((anuncio) => anuncio.id === id);
}

/** O detalhe público do anúncio. Só o do Rex tem dados próprios. */
export function detalhar(anuncio: MeuAnuncio): DetalheDoAnuncio {
  const { id, tipo, titulo, especie, cidade, uf, publicadoEm, fotoPrincipal } = anuncio;
  const base = { id, tipo, titulo, especie, cidade, uf, publicadoEm, fotos: [fotoPrincipal], bairro: 'Centro' };
  const dataDoOcorrido = tipo === 'doacao' ? undefined : publicadoEm.slice(0, 10);
  if (id !== 'a1') return { ...base, dataDoOcorrido, descricao: 'Descrição escrita por quem publicou o anúncio.' };
  return {
    ...base, dataDoOcorrido, bairro: 'Savassi', nome: 'Rex', sexo: 'macho', porte: 'medio', cor: 'Caramelo, peito claro',
    pontoDeReferencia: 'Perto da praça da Savassi',
    fotos: [1, 2, 3, 4].map((n) => fotoPrincipal.replace('-1.jpg', `-${n}.jpg`)),
    descricao: 'Saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha.\n\nÉ dócil, mas pode correr se for perseguido.',
  };
}
