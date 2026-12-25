import {
  MAXIMO_DE_FOTOS,
  TAMANHOS_DO_ANUNCIO,
  diaEmBrasilia,
  tamanhoDoTexto as tamanho,
  umAnoAntes,
  type Tipo,
} from '@lost-pets/contracts';
import type { Campo, Erros, Passo, Rascunho } from './tipos';

export { MAXIMO_DE_FOTOS };
export const MARGEM_MAXIMA_EM_METROS = 2_000;

/** Como cada campo é chamado na mensagem. Os limites são os do contrato. */
const NOMES: Record<keyof typeof TAMANHOS_DO_ANUNCIO, string> = {
  titulo: 'O título',
  descricao: 'A descrição',
  bairro: 'O bairro',
  pontoDeReferencia: 'O ponto de referência',
  nome: 'O nome',
  cor: 'A cor',
  nomeDoContato: 'O nome',
};

const DDDS = new Set(
  (
    '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 ' +
    '61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'
  ).split(' '),
);

const caracteres = (n: number) => (n === 1 ? '1 caractere' : `${n} caracteres`);

function erroDoTamanho(campo: keyof typeof TAMANHOS_DO_ANUNCIO, texto: string, vazio?: string): string | undefined {
  const { minimo, maximo } = TAMANHOS_DO_ANUNCIO[campo];
  const nome = NOMES[campo];
  const n = tamanho(texto);
  if (n === 0) return minimo > 0 ? vazio : undefined;
  if (n < minimo) return `${nome} tem ${caracteres(n)}. Use pelo menos ${minimo}.`;
  if (n > maximo) return `${nome} tem ${caracteres(n)}. Use no máximo ${maximo}.`;
}

export { diaEmBrasilia as hojeEmBrasilia, umAnoAntes };

export function dataPorExtenso(dia: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(dia));
}

/** Só os dígitos do número nacional, sem o +55. */
function digitosDoWhatsapp(texto: string): string {
  const digitos = texto.replace(/\D/g, '');
  return digitos.length > 11 && digitos.startsWith('55') ? digitos.slice(2) : digitos;
}

/** Para o envio, com o número já conferido por `errosDoRascunho`. */
export const whatsappEmE164 = (texto: string): string => `+55${digitosDoWhatsapp(texto)}`;

export function formatarWhatsapp(texto: string): string {
  const d = digitosDoWhatsapp(texto);
  if (d.length !== 10 && d.length !== 11) return texto;
  return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
}

function erroDoWhatsapp(texto: string): string | undefined {
  if (!texto.trim()) return 'Escreva o número do WhatsApp, com DDD.';
  const d = digitosDoWhatsapp(texto);
  if (d.length < 10) return 'Faltam dígitos. Escreva o DDD e o número inteiro.';
  if (d.length > 11) return 'Há dígitos demais. Escreva só o DDD e o número.';
  if (!DDDS.has(d.slice(0, 2))) return `O DDD ${d.slice(0, 2)} não existe. Confira os dois primeiros dígitos.`;
  const valido = d.length === 11 ? d[2] === '9' : /[2-5]/.test(d[2]!);
  if (!valido) return 'Confira o número. Celular tem 9 dígitos e começa com 9; fixo tem 8.';
}

const VERBO_DA_DATA: Record<Tipo, string> = {
  perdido: 'o pet sumiu',
  encontrado: 'você encontrou o pet',
  doacao: '',
};

function erroDaData(r: Rascunho, diaDaPublicacao: string): string | undefined {
  if (!r.tipo || r.tipo === 'doacao') return;
  if (!r.dataDoOcorrido) return `Escolha o dia em que ${VERBO_DA_DATA[r.tipo]}.`;
  if (r.dataDoOcorrido > diaDaPublicacao) return 'Este dia ainda não chegou. Escolha hoje ou um dia anterior.';
  if (r.dataDoOcorrido < umAnoAntes(diaDaPublicacao)) {
    return `A data é de mais de 1 ano atrás. Escolha a partir de ${dataPorExtenso(umAnoAntes(diaDaPublicacao))}.`;
  }
}

/** Os campos de cada passo, na ordem em que aparecem. */
export const CAMPOS_DO_PASSO: Record<Passo, Campo[]> = {
  tipo: ['tipo'],
  fotos: ['fotos'],
  pet: ['especie', 'nome', 'cor'],
  local: ['localizacao', 'uf', 'cidade', 'bairro', 'pontoDeReferencia', 'dataDoOcorrido'],
  textos: ['titulo', 'descricao', 'nomeDoContato', 'whatsapp'],
  conferir: [],
};

/**
 * Todos os erros do rascunho.
 * @param diaDaPublicacao hoje ou, na edição, o dia em que o anúncio foi publicado
 */
export function errosDoRascunho(r: Rascunho, diaDaPublicacao: string): Erros {
  const erros: Erros = {
    tipo: r.tipo ? undefined : 'Escolha o tipo do anúncio.',
    fotos: r.fotos.length > 0 ? undefined : 'Escolha pelo menos 1 foto.',
    especie: r.especie ? undefined : 'Escolha a espécie.',
    nome: erroDoTamanho('nome', r.nome),
    cor: erroDoTamanho('cor', r.cor),
    localizacao: r.localizacao ? undefined : 'Falta a localização. Ela só pode ser obtida perto do local.',
    uf: r.uf ? undefined : 'Escolha o estado.',
    // Sem o estado, a lista de cidades ainda não existe: um erro por vez.
    cidade: !r.uf || r.cidade ? undefined : 'Escolha uma cidade da lista.',
    bairro: erroDoTamanho('bairro', r.bairro, 'Escreva o bairro.'),
    pontoDeReferencia: erroDoTamanho('pontoDeReferencia', r.pontoDeReferencia),
    dataDoOcorrido: erroDaData(r, diaDaPublicacao),
    titulo: erroDoTamanho('titulo', tituloDoRascunho(r), 'Escreva um título.'),
    descricao: erroDoTamanho('descricao', r.descricao, 'Escreva uma descrição.'),
    nomeDoContato: erroDoTamanho('nomeDoContato', r.nomeDoContato, 'Escreva o nome de quem vai atender.'),
    whatsapp: erroDoWhatsapp(r.whatsapp),
  };
  return Object.fromEntries(Object.entries(erros).filter(([, erro]) => erro));
}

export function errosDoPasso(passo: Passo, erros: Erros): Erros {
  return Object.fromEntries(CAMPOS_DO_PASSO[passo].filter((campo) => erros[campo]).map((campo) => [campo, erros[campo]]));
}

/** O nome que a API dá a cada campo que a tela mostra. O que não está aqui não tem onde aparecer. */
const CAMPO_DA_API: Partial<Record<string, Campo>> = {
  fotos: 'fotos',
  especie: 'especie',
  nome: 'nome',
  cor: 'cor',
  uf: 'uf',
  cidade: 'cidade',
  bairro: 'bairro',
  pontoDeReferencia: 'pontoDeReferencia',
  dataDoOcorrido: 'dataDoOcorrido',
  titulo: 'titulo',
  descricao: 'descricao',
  'contato.nome': 'nomeDoContato',
  'contato.whatsapp': 'whatsapp',
};

/** Os campos que a API recusou, com a mensagem da regra da tela, se ela também os recusa. */
export function errosDaRecusa(campos: string[], r: Rascunho, diaDaPublicacao: string): Erros {
  const daTela = errosDoRascunho(r, diaDaPublicacao);
  const erros: Erros = {};
  for (const nome of campos) {
    // A localização vem com o caminho de dentro, como `localizacao.margemEmMetros`.
    const campo = nome.split('.')[0] === 'localizacao' ? 'localizacao' : CAMPO_DA_API[nome];
    if (campo) erros[campo] = daTela[campo] ?? 'Não foi aceito. Confira e informe de novo.';
  }
  return erros;
}

/** Como o formulário abre: a data de hoje e o nome da conta no contato. */
export function rascunhoInicial(nomeDaConta: string, agora: Date): Rascunho {
  return {
    fotos: [],
    nome: '',
    cor: '',
    uf: '',
    cidade: '',
    bairro: '',
    pontoDeReferencia: '',
    dataDoOcorrido: diaEmBrasilia(agora),
    descricao: '',
    nomeDoContato: nomeDaConta,
    whatsapp: '',
  };
}

const SITUACAO: Record<Tipo, [masculino: string, feminino: string]> = {
  perdido: ['perdido', 'perdida'],
  encontrado: ['encontrado', 'encontrada'],
  doacao: ['para doação', 'para doação'],
};

/** "Rex, cachorro perdido no bairro Savassi", com o que já foi informado. */
export function sugestaoDeTitulo(r: Rascunho): string {
  if (!r.tipo) return '';
  const femea = r.sexo === 'femea' && r.especie !== 'outro';
  const especie = r.especie === 'cachorro' ? (femea ? 'cachorra' : 'cachorro') : r.especie === 'gato' ? (femea ? 'gata' : 'gato') : 'pet';
  const nome = r.nome.trim();
  const base = `${nome ? `${nome}, ` : ''}${especie} ${SITUACAO[r.tipo][femea ? 1 : 0]}`;
  const bairro = r.bairro.trim().replace(/^bairro\s+/i, '');
  const inteiro = bairro ? `${base} no bairro ${bairro}` : base;
  const titulo = tamanho(inteiro) <= TAMANHOS_DO_ANUNCIO.titulo.maximo ? inteiro : base;
  return titulo.charAt(0).toUpperCase() + titulo.slice(1);
}

export const tituloDoRascunho = (r: Rascunho): string => r.titulo ?? sugestaoDeTitulo(r);
