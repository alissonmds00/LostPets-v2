import type { Desfecho, Especie, Porte, Sexo, Tipo } from '@lost-pets/contracts';
import type { Estado } from '../anuncios/esquema.js';

export interface Exemplo {
  /** Liga o anúncio às fotos do manifesto. */
  slug: string;
  tipo: Tipo;
  /** Sem ele, o anúncio é Ativo. */
  estado?: Estado;
  /** Só em Encerrado; `ha` são os dias entre o encerramento e o dia de referência. */
  encerramento?: { desfecho: Desfecho; ha: number };
  titulo: string;
  descricao: string;
  especie: Especie;
  nome?: string;
  sexo?: Sexo;
  porte?: Porte;
  cor?: string;
  pontoDeReferencia?: string;
  bairro: string;
  cidade: string;
  uf: string;
  /** 2 casas decimais: só existe a localização aproximada (ADR-0002). */
  latitude: number;
  longitude: number;
  /** Dias entre a publicação e o dia de referência. */
  publicadoHa: number;
  /** Dias entre o ocorrido e o dia de referência; ausente em Doação. Nunca menor que `publicadoHa`. */
  ocorridoHa?: number;
}

/** A posição na lista define o id do anúncio e o contato: acrescente só no fim. */
export const EXEMPLOS: Exemplo[] = [
  {
    slug: 'rex', tipo: 'perdido', titulo: 'Rex fugiu durante os fogos na Savassi', especie: 'cachorro', nome: 'Rex', sexo: 'macho', porte: 'medio', cor: 'Caramelo, peito claro',
    bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG', latitude: -19.94, longitude: -43.93, pontoDeReferencia: 'Perto da praça da Savassi', ocorridoHa: 0, publicadoHa: 0,
    descricao: 'Rex saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha. É manso, mas está com medo e pode correr se alguém tentar segurar.\n\nSe você o vir, não corra atrás. Agache, chame pelo nome e observe para que lado ele vai.',
  },
  {
    slug: 'bidu', tipo: 'encontrado', titulo: 'Cachorro de coleira vermelha encontrado na avenida', especie: 'cachorro', sexo: 'macho', porte: 'medio', cor: 'Branco com manchas marrons',
    bairro: 'Boa Viagem', cidade: 'Recife', uf: 'PE', latitude: -8.13, longitude: -34.9, pontoDeReferencia: 'Em frente ao segundo jardim', ocorridoHa: 1, publicadoHa: 0.4,
    descricao: 'Estava parado no canteiro da avenida à noite. Está bem cuidado e a coleira não tem plaquinha. Fica comigo até a família aparecer.',
  },
  {
    slug: 'mel', tipo: 'doacao', titulo: 'Mel, 2 anos, castrada e vacinada, procura uma casa', especie: 'cachorro', nome: 'Mel', sexo: 'femea', porte: 'medio', cor: 'Creme',
    bairro: 'Santa Tereza', cidade: 'Belo Horizonte', uf: 'MG', latitude: -19.91, longitude: -43.91, publicadoHa: 3,
    descricao: 'Mel convive bem com crianças e com outros cães. Está castrada, vacinada e vermifugada. Precisa de um lugar com espaço para passear todos os dias.',
  },
  {
    slug: 'luna', tipo: 'perdido', titulo: 'Luna sumiu do apartamento', especie: 'gato', nome: 'Luna', sexo: 'femea', porte: 'pequeno', cor: 'Cinza rajada',
    bairro: 'Vila Madalena', cidade: 'São Paulo', uf: 'SP', latitude: -23.55, longitude: -46.69, pontoDeReferencia: 'Perto da escadaria', ocorridoHa: 2, publicadoHa: 1.2,
    descricao: 'Luna nunca tinha saído de casa. Deve estar escondida em garagem, jardim ou telhado próximo. Tem as patas da frente brancas e olhos verdes.',
  },
  {
    slug: 'frajola', tipo: 'encontrado', titulo: 'Gato preto e branco no portão da escola', especie: 'gato', cor: 'Preto e branco',
    bairro: 'Cidade Baixa', cidade: 'Porto Alegre', uf: 'RS', latitude: -30.04, longitude: -51.22, ocorridoHa: 3, publicadoHa: 2.1,
    descricao: 'Aparece todas as manhãs no portão da escola e procura as pessoas. Parece ter casa.',
  },
  {
    slug: 'thor', tipo: 'perdido', titulo: 'Thor, husky de olhos azuis e máscara cinza, sumiu na trilha do parque municipal', especie: 'cachorro', nome: 'Thor Augusto de Bragança', sexo: 'macho', porte: 'grande', cor: 'Branco com máscara e orelhas cinza, ponta do rabo clara',
    bairro: 'Conjunto Habitacional Presidente Castelo Branco', cidade: 'São José do Vale do Rio Preto', uf: 'RJ', latitude: -22.15, longitude: -42.92,
    pontoDeReferencia: 'Entrada da trilha do parque municipal, ao lado do estacionamento e do quiosque de água de coco, perto da ponte velha', ocorridoHa: 12, publicadoHa: 2.6,
    descricao: 'Thor estava solto comigo na trilha principal do parque quando ouviu um barulho forte e correu em direção à mata. Procuramos até escurecer e voltamos nos dias seguintes, cedo e no fim da tarde, sem encontrar nenhum sinal.\n\nEle tem quatro anos, olhos azuis bem claros, uma máscara cinza que cobre a testa e as duas orelhas em pé da mesma cor. O peito e as patas são brancos. Tem uma cicatriz pequena e sem pelo atrás da pata traseira esquerda, que só se vê de perto.\n\nÉ um cachorro dócil, acostumado com crianças, mas desconfia de homens com boné e não gosta que segurem a coleira. Atende por Thor e costuma se aproximar quando alguém se senta no chão e fala baixo.\n\nEle toma um remédio diário para a tireoide, então cada dia conta. Se você o encontrar, ofereça água e mantenha-o em um lugar fechado e com sombra. Uma foto do lugar já ajuda muito, mesmo que ele não deixe você chegar perto.',
  },
  {
    slug: 'filhotes', tipo: 'doacao', titulo: 'Filhotes de 60 dias para doação', especie: 'cachorro', porte: 'medio', cor: 'Caramelo e branco',
    bairro: 'Benfica', cidade: 'Fortaleza', uf: 'CE', latitude: -3.74, longitude: -38.54, publicadoHa: 2.8,
    descricao: 'São quatro filhotes, dois machos e duas fêmeas, já desmamados e vermifugados.',
  },
  {
    slug: 'calo', tipo: 'perdido', titulo: 'Calopsita voou pela janela da cozinha', especie: 'outro', nome: 'Chico', cor: 'Cinza, cabeça amarela',
    bairro: 'Batel', cidade: 'Curitiba', uf: 'PR', latitude: -25.44, longitude: -49.29, ocorridoHa: 3, publicadoHa: 2.9,
    descricao: 'Chico assobia o hino do time e pousa no ombro de quem ele conhece.',
  },
  {
    slug: 'pretinha', tipo: 'encontrado', titulo: 'Cadela preta e mansa, com medo de carro', especie: 'cachorro', sexo: 'femea', porte: 'medio', cor: 'Preto, peito branco',
    bairro: 'Rio Vermelho', cidade: 'Salvador', uf: 'BA', latitude: -13.01, longitude: -38.49, ocorridoHa: 4, publicadoHa: 3.2,
    descricao: 'Segue as pessoas na calçada, mas não atravessa a rua. Está em um quintal seguro.',
  },
  {
    slug: 'simba', tipo: 'perdido', titulo: 'Simba não voltou para casa', especie: 'gato', nome: 'Simba', sexo: 'macho', porte: 'pequeno', cor: 'Laranja rajado',
    bairro: 'Trindade', cidade: 'Florianópolis', uf: 'SC', latitude: -27.59, longitude: -48.52, ocorridoHa: 5, publicadoHa: 3.7,
    descricao: 'Costuma sair à tarde e voltar antes de escurecer. Desta vez não voltou.',
  },
  {
    slug: 'mingau', tipo: 'doacao', titulo: 'Mingau, gato branco e tranquilo', especie: 'gato', nome: 'Mingau', sexo: 'macho', porte: 'pequeno', cor: 'Branco',
    bairro: 'Setor Bueno', cidade: 'Goiânia', uf: 'GO', latitude: -16.7, longitude: -49.27, publicadoHa: 4.1,
    descricao: 'Gosta de sol e de silêncio. Prefere ser o único gato da casa.',
  },
  {
    slug: 'bolinha', tipo: 'encontrado', titulo: 'Coelho cinza no jardim do prédio', especie: 'outro', cor: 'Cinza',
    bairro: 'Asa Norte', cidade: 'Brasília', uf: 'DF', latitude: -15.76, longitude: -47.88, ocorridoHa: 5, publicadoHa: 4.4,
    descricao: 'Está calmo e come bem. Ninguém do prédio o reconheceu.',
  },
  {
    slug: 'bento', tipo: 'perdido', estado: 'encerrado', encerramento: { desfecho: 'reencontrado', ha: 2 }, titulo: 'Bento se perdeu na feira de domingo', especie: 'cachorro', nome: 'Bento', sexo: 'macho', porte: 'pequeno', cor: 'Preto e caramelo',
    bairro: 'Centro', cidade: 'Ouro Preto', uf: 'MG', latitude: -20.39, longitude: -43.5, ocorridoHa: 6, publicadoHa: 5,
    descricao: 'Soltou-se da guia no meio da feira.',
  },
  {
    slug: 'nina', tipo: 'encontrado', titulo: 'Gata siamesa dentro da garagem', especie: 'gato', sexo: 'femea', cor: 'Creme com rosto marrom',
    bairro: 'Tijuca', cidade: 'Rio de Janeiro', uf: 'RJ', latitude: -22.93, longitude: -43.24, ocorridoHa: 7, publicadoHa: 5.6,
    descricao: 'Entrou na garagem durante a chuva e ficou.',
  },
  {
    slug: 'amora', tipo: 'doacao', titulo: 'Amora, gata de três cores', especie: 'gato', nome: 'Amora', sexo: 'femea', porte: 'pequeno', cor: 'Branca, preta e laranja',
    bairro: 'Casa Forte', cidade: 'Recife', uf: 'PE', latitude: -8.04, longitude: -34.92, publicadoHa: 6,
    descricao: 'Tem um ano e está castrada.',
  },
  {
    slug: 'choco', tipo: 'perdido', titulo: 'Choco fugiu do pet shop', especie: 'cachorro', nome: 'Choco', sexo: 'macho', porte: 'grande', cor: 'Chocolate',
    bairro: 'Moema', cidade: 'São Paulo', uf: 'SP', latitude: -23.6, longitude: -46.66, ocorridoHa: 8, publicadoHa: 7,
    descricao: 'Usa coleira preta com medalha.',
  },
  {
    slug: 'tigre', tipo: 'encontrado', titulo: 'Cachorro rajado perto da rodoviária', especie: 'cachorro', porte: 'grande', cor: 'Rajado, focinho branco',
    bairro: 'Jardim América', cidade: 'Londrina', uf: 'PR', latitude: -23.31, longitude: -51.17, ocorridoHa: 9, publicadoHa: 8,
    descricao: 'Apareceu à noite, com fome. Já foi ao veterinário e está bem.',
  },
  {
    slug: 'pipoca', tipo: 'doacao', titulo: 'Pipoca, porte pequeno, ideal para apartamento', especie: 'cachorro', nome: 'Pipoca', sexo: 'femea', porte: 'pequeno', cor: 'Branca e caramelo',
    bairro: 'Icaraí', cidade: 'Niterói', uf: 'RJ', latitude: -22.9, longitude: -43.11, publicadoHa: 9,
    descricao: 'Late pouco e já usa tapete higiênico.',
  },
  {
    slug: 'malhada', tipo: 'perdido', titulo: 'Gata rajada com coleira de guizo', especie: 'gato', nome: 'Malhada', sexo: 'femea', cor: 'Marrom rajada',
    bairro: 'Pituba', cidade: 'Salvador', uf: 'BA', latitude: -13, longitude: -38.46, ocorridoHa: 11, publicadoHa: 10,
    descricao: 'A coleira pode ter caído.',
  },
  {
    slug: 'zeca', tipo: 'encontrado', titulo: 'Cachorro cinza com coleira laranja', especie: 'cachorro', porte: 'grande', cor: 'Cinza',
    bairro: 'Ponta Negra', cidade: 'Natal', uf: 'RN', latitude: -5.88, longitude: -35.18, ocorridoHa: 12, publicadoHa: 11,
    descricao: 'Estava na faixa de areia, sem ninguém por perto.',
  },
  {
    slug: 'sombra', tipo: 'doacao', estado: 'em_analise', titulo: 'Sombra, gata preta de 8 meses', especie: 'gato', nome: 'Sombra', sexo: 'femea', porte: 'pequeno', cor: 'Preta',
    bairro: 'Bom Fim', cidade: 'Porto Alegre', uf: 'RS', latitude: -30.03, longitude: -51.21, publicadoHa: 12,
    descricao: 'Brinca muito e se dá bem com cães.',
  },
  {
    slug: 'jade', tipo: 'encontrado', titulo: 'Gato creme no estacionamento do mercado', especie: 'gato', cor: 'Creme rajado',
    bairro: 'Aldeota', cidade: 'Fortaleza', uf: 'CE', latitude: -3.73, longitude: -38.5, ocorridoHa: 14, publicadoHa: 13,
    descricao: 'Está em lar temporário.',
  },
  {
    slug: 'kiwi', tipo: 'perdido', estado: 'expirado', titulo: 'Kiwi escapou durante o passeio', especie: 'cachorro', nome: 'Kiwi', sexo: 'femea', porte: 'medio', cor: 'Marrom',
    bairro: 'Cambuí', cidade: 'Campinas', uf: 'SP', latitude: -22.89, longitude: -47.05, ocorridoHa: 16, publicadoHa: 15,
    descricao: 'Foi vista pela última vez perto do bosque.',
  },
  {
    slug: 'fumaca', tipo: 'perdido', titulo: 'Fumaça, gato cinza de olhos laranja', especie: 'gato', nome: 'Fumaça', sexo: 'macho', cor: 'Cinza',
    bairro: 'Jardim da Penha', cidade: 'Vitória', uf: 'ES', latitude: -20.29, longitude: -40.29, ocorridoHa: 21, publicadoHa: 20,
    descricao: 'Tímido, só se aproxima à noite.',
  },
];
