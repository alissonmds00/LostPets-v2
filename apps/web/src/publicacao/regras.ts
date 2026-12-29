import {
  MAXIMO_DE_FOTOS,
  TAMANHOS_DO_ANUNCIO,
  dddExiste,
  diaEmBrasilia,
  normalizarWhatsapp,
  tamanhoDoTexto as tamanho,
  umAnoAntes,
  type LimiteDeAnuncios,
  type ProprioAnuncio,
  type Tipo,
} from '@lost-pets/contracts';
import type { Campo, Erros, Passo, Rascunho, ResultadoDoCep } from './tipos';

export { MAXIMO_DE_FOTOS };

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

/** "5 anúncios em 30 dias", com o limite em vigor. */
export function anunciosNoPeriodo({ anuncios, dias }: LimiteDeAnuncios): string {
  return `${anuncios === 1 ? '1 anúncio' : `${anuncios} anúncios`} em ${dias === 1 ? '1 dia' : `${dias} dias`}`;
}

/** "3 MB" ou "1,5 MB"; abaixo de 1 MB, em KB. Para baixo, para nunca prometer mais do que passa. */
export function tamanhoPorExtenso(bytes: number): string {
  const mega = 1024 * 1024;
  const [valor, unidade] = bytes < mega ? [bytes / 1024, 'KB'] : [bytes / mega, 'MB'];
  return `${(Math.floor(valor * 10) / 10).toLocaleString('pt-BR')} ${unidade}`;
}

export function dataPorExtenso(dia: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(dia));
}

/** Com máscara, o número que o contrato aceita; o recusado fica como foi escrito. */
export function formatarWhatsapp(texto: string): string {
  const d = normalizarWhatsapp(texto)?.slice(3);
  if (!d) return texto;
  return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
}

/** Para quem sai do formulário para entrar de novo ou aceitar os termos. */
export const oQueSePerdeAoSair = (editando: boolean): string =>
  editando
    ? 'O que você mudou aqui precisará ser mudado outra vez.'
    : 'Os textos continuam nesta aba. As fotos novas, o WhatsApp e a localização precisarão ser informados outra vez.';

/** `00000-000`, com só os dígitos do que foi digitado. */
export function mascararCep(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

/** `undefined` quando o ponto não vem de um CEP. */
export const cepDoRascunho = ({ localizacao }: Rascunho): ResultadoDoCep | undefined =>
  localizacao && 'cep' in localizacao ? localizacao : undefined;

function erroDoWhatsapp(texto: string): string | undefined {
  if (!texto.trim()) return 'Escreva o número do WhatsApp, com DDD.';
  if (normalizarWhatsapp(texto)) return;
  // Quem decide é o contrato; daqui em diante, só se escolhe a mensagem.
  const digitos = texto.replace(/\D/g, '');
  const d = digitos.length > 11 && digitos.startsWith('55') ? digitos.slice(2) : digitos;
  if (d.length < 10) return 'Faltam dígitos. Escreva o DDD e o número inteiro.';
  if (d.length > 11) return 'Há dígitos demais. Escreva só o DDD e o número.';
  if (!dddExiste(d.slice(0, 2))) return `O DDD ${d.slice(0, 2)} não existe. Confira os dois primeiros dígitos.`;
  return 'Confira o número. Celular tem 9 dígitos e começa com 9; fixo tem 8.';
}

const VERBO_DA_DATA: Record<Tipo, string> = {
  perdido: 'o pet sumiu',
  encontrado: 'você encontrou o pet',
  doacao: '',
};

function erroDaData(r: Rascunho, diaDaPublicacao: string, editando: boolean): string | undefined {
  if (!r.tipo || r.tipo === 'doacao') return;
  if (!r.dataDoOcorrido) return `Escolha o dia em que ${VERBO_DA_DATA[r.tipo]}.`;
  if (r.dataDoOcorrido > diaDaPublicacao) {
    return editando && diaDaPublicacao < diaEmBrasilia(new Date())
      ? `O anúncio foi publicado em ${dataPorExtenso(diaDaPublicacao)}. Escolha esse dia ou um anterior.`
      : 'Este dia ainda não chegou. Escolha hoje ou um dia anterior.';
  }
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
export function errosDoRascunho(r: Rascunho, diaDaPublicacao: string, editando = false): Erros {
  const erros: Erros = {
    tipo: r.tipo ? undefined : 'Escolha o tipo do anúncio.',
    fotos: r.fotos.length > 0 ? undefined : 'Escolha pelo menos 1 foto.',
    especie: r.especie ? undefined : 'Escolha a espécie.',
    nome: erroDoTamanho('nome', r.nome),
    cor: erroDoTamanho('cor', r.cor),
    localizacao: r.localizacao ? undefined : 'Falta a localização. Use a do aparelho ou informe o CEP do lugar.',
    uf: r.uf ? undefined : 'Escolha o estado.',
    // Sem o estado, a lista de cidades ainda não existe: um erro por vez.
    cidade: !r.uf || r.cidade ? undefined : 'Escolha uma cidade da lista.',
    bairro: erroDoTamanho('bairro', r.bairro, 'Escreva o bairro.'),
    pontoDeReferencia: erroDoTamanho('pontoDeReferencia', r.pontoDeReferencia),
    dataDoOcorrido: erroDaData(r, diaDaPublicacao, editando),
    titulo: erroDoTamanho('titulo', tituloDoRascunho(r), 'Escreva um título.'),
    descricao: erroDoTamanho('descricao', r.descricao, 'Escreva uma descrição.'),
    nomeDoContato: erroDoTamanho('nomeDoContato', r.nomeDoContato, 'Escreva o nome de quem vai atender.'),
    whatsapp: erroDoWhatsapp(r.whatsapp),
  };
  return Object.fromEntries(Object.entries(erros).filter(([, erro]) => erro));
}

/** Um erro que acabou sai de `erros` com a chave: o envio conta as chaves, e uma sem mensagem o impediria calado. */
export function semOsErrosDe(erros: Erros, campos: string[]): Erros {
  return Object.fromEntries(Object.entries(erros).filter(([campo]) => !campos.includes(campo)));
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
  localizacao: 'localizacao',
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
export function errosDaRecusa(campos: string[], r: Rascunho, diaDaPublicacao: string, editando = false): Erros {
  const daTela = errosDoRascunho(r, diaDaPublicacao, editando);
  const erros: Erros = {};
  for (const nome of campos) {
    const campo = CAMPO_DA_API[nome];
    if (!campo) continue;
    // Uma cidade da lista só é recusada quando o ponto viria do centro dela, e ela não tem um.
    const semCentro = campo === 'cidade' && r.localizacao?.origem === 'cidade';
    erros[campo] =
      daTela[campo] ??
      (semCentro
        ? 'Ainda não temos o centro desta cidade. Use o CEP do lugar ou a localização do aparelho.'
        : 'Não foi aceito. Confira e informe de novo.');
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

/** Como a edição abre: o anúncio como está, mesmo que algum campo já não caiba nas regras. */
export function rascunhoDoAnuncio(a: ProprioAnuncio): Rascunho {
  return {
    tipo: a.tipo,
    fotos: a.fotos,
    especie: a.especie,
    nome: a.nome ?? '',
    sexo: a.sexo,
    porte: a.porte,
    cor: a.cor ?? '',
    localizacao: { origem: 'anuncio' },
    uf: a.uf,
    cidade: a.cidade,
    bairro: a.bairro,
    pontoDeReferencia: a.pontoDeReferencia ?? '',
    dataDoOcorrido: a.dataDoOcorrido ?? '',
    titulo: a.titulo,
    descricao: a.descricao,
    nomeDoContato: a.contato.nome,
    whatsapp: formatarWhatsapp(a.contato.whatsapp),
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
