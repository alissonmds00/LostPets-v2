import { fotos } from './fotos';
import { diaEmSaoPaulo } from './texto';
import type { Anuncio } from './tipos';

type Exemplo = Omit<Anuncio, 'id' | 'fotos' | 'publicadoEm' | 'dataDoOcorrido'> & {
  fotos: string[];
  /** Dias desde o ocorrido. Ausente em Doação. */
  ocorridoHa?: number;
  publicadoHa: number;
};

export const ID_COM_QUATRO_FOTOS = idDeExemplo(0);
export const ID_COM_UMA_FOTO = idDeExemplo(4);
export const ID_COM_TEXTO_LONGO = idDeExemplo(5);
export const ID_DE_DOACAO = idDeExemplo(2);
export const ID_DE_ENCONTRADO = idDeExemplo(1);

const EXEMPLOS: Exemplo[] = [
  {
    tipo: 'perdido', titulo: 'Rex fugiu durante os fogos na Savassi', especie: 'Cachorro', nome: 'Rex', sexo: 'Macho', porte: 'Médio', cor: 'Caramelo, peito claro',
    bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG', pontoDeReferencia: 'Perto da praça da Savassi', ocorridoHa: 0, publicadoHa: 0,
    descricao: 'Rex saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha. É manso, mas está com medo e pode correr se alguém tentar segurar.\n\nSe você o vir, não corra atrás. Agache, chame pelo nome e observe para que lado ele vai.',
    fotos: [fotos.rex1, fotos.rex2, fotos.rex3, fotos.rex4],
  },
  {
    tipo: 'encontrado', titulo: 'Cachorro de coleira vermelha encontrado na avenida', especie: 'Cachorro', sexo: 'Macho', porte: 'Médio', cor: 'Branco com manchas marrons',
    bairro: 'Boa Viagem', cidade: 'Recife', uf: 'PE', pontoDeReferencia: 'Em frente ao segundo jardim', ocorridoHa: 1, publicadoHa: 0.4,
    descricao: 'Estava parado no canteiro da avenida à noite. Está bem cuidado e a coleira não tem plaquinha. Fica comigo até a família aparecer.',
    fotos: [fotos.bidu1, fotos.bidu2],
  },
  {
    tipo: 'doacao', titulo: 'Mel, 2 anos, castrada e vacinada, procura uma casa', especie: 'Cachorro', nome: 'Mel', sexo: 'Fêmea', porte: 'Médio', cor: 'Creme',
    bairro: 'Santa Tereza', cidade: 'Belo Horizonte', uf: 'MG', publicadoHa: 3,
    descricao: 'Mel convive bem com crianças e com outros cães. Está castrada, vacinada e vermifugada. Precisa de um lugar com espaço para passear todos os dias.',
    fotos: [fotos.mel1],
  },
  {
    tipo: 'perdido', titulo: 'Luna sumiu do apartamento', especie: 'Gato', nome: 'Luna', sexo: 'Fêmea', porte: 'Pequeno', cor: 'Cinza rajada',
    bairro: 'Vila Madalena', cidade: 'São Paulo', uf: 'SP', pontoDeReferencia: 'Perto da escadaria', ocorridoHa: 2, publicadoHa: 1.2,
    descricao: 'Luna nunca tinha saído de casa. Deve estar escondida em garagem, jardim ou telhado próximo. Tem as patas da frente brancas e olhos verdes.',
    fotos: [fotos.luna1, fotos.luna2],
  },
  {
    tipo: 'encontrado', titulo: 'Gato preto e branco no portão da escola', especie: 'Gato', cor: 'Preto e branco',
    bairro: 'Cidade Baixa', cidade: 'Porto Alegre', uf: 'RS', ocorridoHa: 3, publicadoHa: 2.1,
    descricao: 'Aparece todas as manhãs no portão da escola e procura as pessoas. Parece ter casa.',
    fotos: [fotos.frajola1],
  },
  {
    tipo: 'perdido', titulo: 'Thor, husky de olhos azuis e máscara cinza, sumiu na trilha do parque municipal', especie: 'Cachorro', nome: 'Thor Augusto de Bragança', sexo: 'Macho', porte: 'Grande', cor: 'Branco com máscara e orelhas cinza, ponta do rabo clara',
    bairro: 'Conjunto Habitacional Presidente Castelo Branco', cidade: 'São José do Vale do Rio Preto', uf: 'RJ',
    pontoDeReferencia: 'Na entrada da trilha do parque municipal, ao lado do estacionamento e do quiosque de água de coco perto da ponte velha', ocorridoHa: 12, publicadoHa: 2.6,
    descricao: 'Thor estava solto comigo na trilha principal do parque quando ouviu um barulho forte e correu em direção à mata. Procuramos até escurecer e voltamos nos dias seguintes, cedo e no fim da tarde, sem encontrar nenhum sinal.\n\nEle tem quatro anos, olhos azuis bem claros, uma máscara cinza que cobre a testa e as duas orelhas em pé da mesma cor. O peito e as patas são brancos. Tem uma cicatriz pequena e sem pelo atrás da pata traseira esquerda, que só se vê de perto.\n\nÉ um cachorro dócil, acostumado com crianças, mas desconfia de homens com boné e não gosta que segurem a coleira. Atende por Thor e costuma se aproximar quando alguém se senta no chão e fala baixo.\n\nEle toma um remédio diário para a tireoide, então cada dia conta. Se você o encontrar, ofereça água e mantenha-o em um lugar fechado e com sombra. Uma foto do lugar já ajuda muito, mesmo que ele não deixe você chegar perto.',
    fotos: [fotos.thor1, fotos.thor2],
  },
  {
    tipo: 'doacao', titulo: 'Filhotes de 60 dias para doação', especie: 'Cachorro', porte: 'Médio', cor: 'Caramelo e branco', bairro: 'Benfica', cidade: 'Fortaleza', uf: 'CE', publicadoHa: 2.8,
    descricao: 'São quatro filhotes, dois machos e duas fêmeas, já desmamados e vermifugados.', fotos: [fotos.filhotes1, fotos.filhotes2],
  },
  {
    tipo: 'perdido', titulo: 'Calopsita voou pela janela da cozinha', especie: 'Outro', nome: 'Chico', cor: 'Cinza, cabeça amarela', bairro: 'Batel', cidade: 'Curitiba', uf: 'PR', ocorridoHa: 3, publicadoHa: 2.9,
    descricao: 'Chico assobia o hino do time e pousa no ombro de quem ele conhece.', fotos: [fotos.calo1],
  },
  {
    tipo: 'encontrado', titulo: 'Cadela preta e mansa, com medo de carro', especie: 'Cachorro', sexo: 'Fêmea', porte: 'Médio', cor: 'Preto, peito branco', bairro: 'Rio Vermelho', cidade: 'Salvador', uf: 'BA', ocorridoHa: 4, publicadoHa: 3.2,
    descricao: 'Segue as pessoas na calçada, mas não atravessa a rua. Está em um quintal seguro.', fotos: [fotos.pretinha1, fotos.pretinha2],
  },
  {
    tipo: 'perdido', titulo: 'Simba não voltou para casa', especie: 'Gato', nome: 'Simba', sexo: 'Macho', porte: 'Pequeno', cor: 'Laranja rajado', bairro: 'Trindade', cidade: 'Florianópolis', uf: 'SC', ocorridoHa: 5, publicadoHa: 3.7,
    descricao: 'Costuma sair à tarde e voltar antes de escurecer. Desta vez não voltou.', fotos: [fotos.simba1, fotos.simba2],
  },
  {
    tipo: 'doacao', titulo: 'Mingau, gato branco e tranquilo', especie: 'Gato', nome: 'Mingau', sexo: 'Macho', porte: 'Pequeno', cor: 'Branco', bairro: 'Setor Bueno', cidade: 'Goiânia', uf: 'GO', publicadoHa: 4.1,
    descricao: 'Gosta de sol e de silêncio. Prefere ser o único gato da casa.', fotos: [fotos.mingau1, fotos.mingau2],
  },
  {
    tipo: 'encontrado', titulo: 'Coelho cinza no jardim do prédio', especie: 'Outro', cor: 'Cinza', bairro: 'Asa Norte', cidade: 'Brasília', uf: 'DF', ocorridoHa: 5, publicadoHa: 4.4,
    descricao: 'Está calmo e come bem. Ninguém do prédio o reconheceu.', fotos: [fotos.bolinha1],
  },
  {
    tipo: 'perdido', titulo: 'Bento se perdeu na feira de domingo', especie: 'Cachorro', nome: 'Bento', sexo: 'Macho', porte: 'Pequeno', cor: 'Preto e caramelo', bairro: 'Centro', cidade: 'Ouro Preto', uf: 'MG', ocorridoHa: 6, publicadoHa: 5,
    descricao: 'Soltou-se da guia no meio da feira.', fotos: [fotos.bento1],
  },
  {
    tipo: 'encontrado', titulo: 'Gata siamesa dentro da garagem', especie: 'Gato', sexo: 'Fêmea', cor: 'Creme com rosto marrom', bairro: 'Tijuca', cidade: 'Rio de Janeiro', uf: 'RJ', ocorridoHa: 7, publicadoHa: 5.6,
    descricao: 'Entrou na garagem durante a chuva e ficou.', fotos: [fotos.nina1],
  },
  {
    tipo: 'doacao', titulo: 'Amora, gata de três cores', especie: 'Gato', nome: 'Amora', sexo: 'Fêmea', porte: 'Pequeno', cor: 'Branca, preta e laranja', bairro: 'Casa Forte', cidade: 'Recife', uf: 'PE', publicadoHa: 6,
    descricao: 'Tem um ano e está castrada.', fotos: [fotos.amora1],
  },
  {
    tipo: 'perdido', titulo: 'Choco fugiu do pet shop', especie: 'Cachorro', nome: 'Choco', sexo: 'Macho', porte: 'Grande', cor: 'Chocolate', bairro: 'Moema', cidade: 'São Paulo', uf: 'SP', ocorridoHa: 8, publicadoHa: 7,
    descricao: 'Usa coleira preta com medalha.', fotos: [fotos.choco1, fotos.choco2],
  },
  {
    tipo: 'encontrado', titulo: 'Cachorro rajado perto da rodoviária', especie: 'Cachorro', porte: 'Grande', cor: 'Rajado, focinho branco', bairro: 'Jardim América', cidade: 'Londrina', uf: 'PR', ocorridoHa: 9, publicadoHa: 8,
    descricao: 'Apareceu à noite, com fome. Já foi ao veterinário e está bem.', fotos: [fotos.tigre1, fotos.tigre2],
  },
  {
    tipo: 'doacao', titulo: 'Pipoca, porte pequeno, ideal para apartamento', especie: 'Cachorro', nome: 'Pipoca', sexo: 'Fêmea', porte: 'Pequeno', cor: 'Branca e caramelo', bairro: 'Icaraí', cidade: 'Niterói', uf: 'RJ', publicadoHa: 9,
    descricao: 'Late pouco e já usa tapete higiênico.', fotos: [fotos.pipoca1],
  },
  {
    tipo: 'perdido', titulo: 'Gata rajada com coleira de guizo', especie: 'Gato', nome: 'Malhada', sexo: 'Fêmea', cor: 'Marrom rajada', bairro: 'Pituba', cidade: 'Salvador', uf: 'BA', ocorridoHa: 11, publicadoHa: 10,
    descricao: 'A coleira pode ter caído.', fotos: [fotos.malhada1, fotos.malhada2],
  },
  {
    tipo: 'encontrado', titulo: 'Cachorro cinza com coleira laranja', especie: 'Cachorro', porte: 'Grande', cor: 'Cinza', bairro: 'Ponta Negra', cidade: 'Natal', uf: 'RN', ocorridoHa: 12, publicadoHa: 11,
    descricao: 'Estava na faixa de areia, sem ninguém por perto.', fotos: [fotos.zeca1],
  },
  {
    tipo: 'doacao', titulo: 'Sombra, gata preta de 8 meses', especie: 'Gato', nome: 'Sombra', sexo: 'Fêmea', porte: 'Pequeno', cor: 'Preta', bairro: 'Bom Fim', cidade: 'Porto Alegre', uf: 'RS', publicadoHa: 12,
    descricao: 'Brinca muito e se dá bem com cães.', fotos: [fotos.sombra1],
  },
  {
    tipo: 'encontrado', titulo: 'Gato creme no estacionamento do mercado', especie: 'Gato', cor: 'Creme rajado', bairro: 'Aldeota', cidade: 'Fortaleza', uf: 'CE', ocorridoHa: 14, publicadoHa: 13,
    descricao: 'Está em lar temporário.', fotos: [fotos.jade1],
  },
  {
    tipo: 'perdido', titulo: 'Kiwi escapou durante o passeio', especie: 'Cachorro', nome: 'Kiwi', sexo: 'Fêmea', porte: 'Médio', cor: 'Marrom', bairro: 'Cambuí', cidade: 'Campinas', uf: 'SP', ocorridoHa: 16, publicadoHa: 15,
    descricao: 'Foi vista pela última vez perto do bosque.', fotos: [fotos.kiwi1],
  },
  {
    tipo: 'perdido', titulo: 'Fumaça, gato cinza de olhos laranja', especie: 'Gato', nome: 'Fumaça', sexo: 'Macho', cor: 'Cinza', bairro: 'Jardim da Penha', cidade: 'Vitória', uf: 'ES', ocorridoHa: 21, publicadoHa: 20,
    descricao: 'Tímido, só se aproxima à noite.', fotos: [fotos.fumaca1],
  },
];

function idDeExemplo(indice: number): string {
  return `019b4d00-0000-7000-8000-${String(indice + 1).padStart(12, '0')}`;
}

/** Anúncios Ativos com datas relativas a agora, do mais recente ao mais antigo. */
export function anunciosDeExemplo(agora = Date.now()): Anuncio[] {
  const haDias = (dias: number) => new Date(agora - dias * 86_400_000);
  return EXEMPLOS.map(({ ocorridoHa, publicadoHa, fotos: urls, ...resto }, indice) => ({
    ...resto,
    id: idDeExemplo(indice),
    fotos: urls.map((url) => ({ url })),
    publicadoEm: haDias(publicadoHa).toISOString(),
    dataDoOcorrido: ocorridoHa === undefined ? undefined : diaEmSaoPaulo(haDias(ocorridoHa)),
  }));
}
