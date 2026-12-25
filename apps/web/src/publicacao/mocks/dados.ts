import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import { tituloDoRascunho, hojeEmBrasilia } from '../regras';
import type { FotoDoAnuncio, Rascunho } from '../tipos';
import filhotes1 from './fotos/filhotes-1.jpg';
import filhotes2 from './fotos/filhotes-2.jpg';
import frajola1 from './fotos/frajola-1.jpg';
import mingau1 from './fotos/mingau-1.jpg';
import mingau2 from './fotos/mingau-2.jpg';
import rex1 from './fotos/rex-1.jpg';
import rex2 from './fotos/rex-2.jpg';
import rex3 from './fotos/rex-3.jpg';
import rex4 from './fotos/rex-4.jpg';
import rex5 from './fotos/rex-5.jpg';
import simba1 from './fotos/simba-1.jpg';
import thor1 from './fotos/thor-1.jpg';

/** Pessoas, números e anúncios inventados. As fotos são as ilustrações dos dados de demonstração. */
export interface Conta {
  nome: string;
  faltaAceite?: boolean;
}

export const MARINA: Conta = { nome: 'Marina Azevedo' };
export const MARINA_SEM_ACEITE: Conta = { ...MARINA, faltaAceite: true };
/** 58 caracteres, de no máximo 60, com um primeiro nome que não cabe no cabeçalho. */
export const NOME_LONGO: Conta = { nome: 'Maximiliana-Guilhermina Albuquerque de Vasconcelos Brandão' };

const NUMERO_FICTICIO = '(31) 90000-0000';

const foto = (id: string, imagem: { src: string }): FotoDoAnuncio => ({ id, url: imagem.src });
export const FOTOS_DO_REX = [foto('rex-1', rex1), foto('rex-2', rex2), foto('rex-3', rex3), foto('rex-4', rex4), foto('rex-5', rex5)];

const DIA = 86_400_000;
export const diasAntes = (agora: Date, dias: number) => new Date(agora.getTime() - dias * DIA);

/** Como o formulário abre: data de hoje e nome da conta (CA-39). */
export function rascunhoVazio(agora: Date): Rascunho {
  return {
    fotos: [],
    nome: '',
    cor: '',
    uf: '',
    cidade: '',
    bairro: '',
    pontoDeReferencia: '',
    dataDoOcorrido: hojeEmBrasilia(agora),
    descricao: '',
    nomeDoContato: MARINA.nome,
    whatsapp: '',
  };
}

export function rascunhoDoRex(agora: Date): Rascunho {
  return {
    tipo: 'perdido',
    fotos: FOTOS_DO_REX.slice(0, 3),
    especie: 'cachorro',
    nome: 'Rex',
    sexo: 'macho',
    porte: 'medio',
    cor: 'Caramelo, peito claro',
    localizacao: { origem: 'aparelho', latitude: -19.94, longitude: -43.93 },
    uf: 'MG',
    cidade: 'Belo Horizonte',
    bairro: 'Savassi',
    pontoDeReferencia: 'Perto da praça da Savassi',
    dataDoOcorrido: hojeEmBrasilia(diasAntes(agora, 1)),
    descricao:
      'Rex saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha. É manso, mas está com medo e pode correr se alguém tentar segurar.\n\nSe você o vir, não corra atrás. Agache, chame pelo nome e observe para que lado ele vai.',
    nomeDoContato: MARINA.nome,
    whatsapp: NUMERO_FICTICIO,
  };
}

export function rascunhoEncontrado(agora: Date): Rascunho {
  return {
    ...rascunhoDoRex(agora),
    tipo: 'encontrado',
    fotos: [foto('mingau-1', mingau1), foto('mingau-2', mingau2)],
    especie: 'gato',
    nome: '',
    sexo: undefined,
    porte: undefined,
    cor: 'Branco, olhos azuis',
    bairro: 'Floresta',
    pontoDeReferencia: '',
    dataDoOcorrido: hojeEmBrasilia(agora),
    descricao: 'Estava miando embaixo de um carro desde cedo. Está sem coleira, é dócil e parece bem cuidado. Está comigo, com água e comida.',
  };
}

export function rascunhoDeDoacao(agora: Date): Rascunho {
  return {
    ...rascunhoDoRex(agora),
    tipo: 'doacao',
    fotos: [foto('filhotes-1', filhotes1), foto('filhotes-2', filhotes2)],
    nome: '',
    sexo: undefined,
    porte: 'pequeno',
    cor: 'Caramelo e branco',
    bairro: 'Santa Tereza',
    pontoDeReferencia: '',
    titulo: 'Ninhada de 4 filhotes para doação',
    descricao: 'São 2 machos e 2 fêmeas, com 60 dias, vermifugados e com a primeira vacina. Procuram casa com espaço ou quintal fechado.',
  };
}

/** Cada texto no limite da spec ou perto dele. */
export function rascunhoLongo(agora: Date): Rascunho {
  const paragrafo =
    'Ele saiu durante a tempestade, quando o portão da garagem abriu sozinho, e foi visto pela última vez correndo na direção da avenida. Usa coleira vermelha com um guizo, tem uma cicatriz pequena na orelha esquerda e manca um pouco da pata de trás.';
  return {
    ...rascunhoDoRex(agora),
    fotos: FOTOS_DO_REX,
    nome: 'Bartolomeu Augusto Francisco de Todos os Santos e Oliveiras',
    cor: 'Caramelo escuro, com peito branco, patas claras e uma mancha',
    uf: 'MT',
    cidade: 'Vila Bela da Santíssima Trindade',
    bairro: 'Residencial Jardim das Oliveiras do Alto da Boa Vista de Nossa Senhora da Guia',
    pontoDeReferencia:
      'Entre a quadra coberta da escola estadual e a praça do coreto, do lado da padaria que fica em frente ao ponto de ônibus',
    titulo: 'Bartolomeu, cachorro caramelo que manca, sumiu na tempestade perto da rodoviária',
    descricao: [paragrafo, paragrafo, paragrafo, paragrafo].join('\n\n'),
    nomeDoContato: NOME_LONGO.nome,
  };
}

export function anuncioDoRascunho(r: Rascunho, publicadoEm: Date): DetalheDoAnuncio {
  return {
    id: '5f0c1c1e-7a52-4a8e-9a0b-3d1f6c2b7e10',
    tipo: r.tipo ?? 'perdido',
    titulo: tituloDoRascunho(r).trim(),
    descricao: r.descricao.trim(),
    especie: r.especie ?? 'outro',
    fotos: r.fotos.map(({ url }) => url),
    bairro: r.bairro.trim(),
    cidade: r.cidade,
    uf: r.uf,
    nome: r.nome.trim() || undefined,
    sexo: r.sexo,
    porte: r.porte,
    cor: r.cor.trim() || undefined,
    pontoDeReferencia: r.pontoDeReferencia.trim() || undefined,
    dataDoOcorrido: r.tipo === 'doacao' ? undefined : r.dataDoOcorrido,
    publicadoEm: publicadoEm.toISOString(),
  };
}

export function anunciosDaLista(agora: Date): DetalheDoAnuncio[] {
  const com = (r: Rascunho, id: string, dias: number, mudancas: Partial<Rascunho> = {}) => ({
    ...anuncioDoRascunho({ ...r, ...mudancas, dataDoOcorrido: hojeEmBrasilia(diasAntes(agora, dias)) }, diasAntes(agora, dias)),
    id,
  });
  return [
    com(rascunhoDoRex(agora), 'a1', 0),
    com(rascunhoEncontrado(agora), 'a2', 0),
    com(rascunhoDeDoacao(agora), 'a3', 1),
    com(rascunhoDoRex(agora), 'a4', 2, {
      fotos: [foto('frajola-1', frajola1)],
      titulo: 'Frajola não voltou para casa',
      especie: 'gato',
      bairro: 'Centro',
      cidade: 'Contagem',
    }),
    com(rascunhoEncontrado(agora), 'a5', 3, {
      fotos: [foto('thor-1', thor1)],
      titulo: 'Husky encontrado perto do parque',
      especie: 'cachorro',
      bairro: 'Santa Efigênia',
    }),
    com(rascunhoDeDoacao(agora), 'a6', 5, {
      fotos: [foto('simba-1', simba1)],
      titulo: 'Simba, gato laranja de 1 ano',
      especie: 'gato',
      bairro: 'Eldorado',
      cidade: 'Contagem',
    }),
  ];
}

/** Uma amostra: a lista inteira vem do IBGE. */
export const CIDADES: Record<string, string[]> = {
  MG: [
    'Barbacena',
    'Belo Horizonte',
    'Belo Oriente',
    'Belo Vale',
    'Betim',
    'Campo Belo',
    'Conselheiro Lafaiete',
    'Contagem',
    'Diamantina',
    'Divinópolis',
    'Governador Valadares',
    'Ibirité',
    'Ipatinga',
    'Itabira',
    'Juiz de Fora',
    'Montes Claros',
    'Nova Lima',
    'Ouro Preto',
    'Poços de Caldas',
    'Ribeirão das Neves',
    'Sabará',
    'Santa Luzia',
    'São João del Rei',
    'Uberaba',
    'Uberlândia',
    'Varginha',
  ],
  SP: ['Campinas', 'Guarulhos', 'Osasco', 'Ribeirão Preto', 'Santos', 'São José dos Campos', 'São Paulo', 'Sorocaba'],
  RJ: ['Duque de Caxias', 'Niterói', 'Nova Iguaçu', 'Petrópolis', 'Rio de Janeiro', 'São Gonçalo'],
  MT: ['Cuiabá', 'Rondonópolis', 'Sinop', 'Várzea Grande', 'Vila Bela da Santíssima Trindade'],
};
