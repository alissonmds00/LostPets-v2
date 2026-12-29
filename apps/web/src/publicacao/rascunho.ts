import { especieSchema, porteSchema, sexoSchema, tipoSchema, ufSchema } from '@lost-pets/contracts';
import type { Enviado } from './envio-anterior';
import { errosDoRascunho } from './regras';
import { PASSOS, type Campo, type Erros, type Passo, type Rascunho } from './tipos';

/**
 * O que se publica sobrevive à recarga e à sessão vencida no `sessionStorage`, só naquela aba (CA-52). Nunca vão para lá
 * o WhatsApp, a localização, as fotos nem o e-mail: o que se guarda é montado campo a campo, e um campo novo do rascunho
 * fica de fora até ser posto aqui. Sem armazenamento (modo privado, cota), a publicação segue sem rascunho.
 */
export interface RascunhoGuardado {
  rascunho: Rascunho;
  passo: Passo;
  /** A do envio (CA-41): sem ela, repetir um envio que ficou sem resposta publicaria de novo. */
  chave?: string;
  /** Um envio ficou, ou ainda está, sem resposta. */
  semResposta: boolean;
  /** O que ele levou. Ao armazenamento só vão os textos. */
  enviado?: Enviado;
  /** A cidade do rascunho é a sugerida pelo ponto: depois de recarregar, continua sem contar como escolha (CA-61). */
  cidadeAutomatica?: boolean;
  /** A cidade e o bairro do rascunho vieram de um CEP, que não é guardado: com o aparelho, saem como ele sairia (CA-61). */
  lugarDoCep?: boolean;
}

const ARMAZENAMENTO = 'lost-pets:rascunho';
/** Muda quando o formato muda: o que foi guardado no anterior é descartado. */
const VERSAO = 1;

const TEXTOS = [
  'nome',
  'cor',
  'uf',
  'cidade',
  'bairro',
  'pontoDeReferencia',
  'dataDoOcorrido',
  'descricao',
  'nomeDoContato',
] as const;

/** @param conta a marca da conta, para o rascunho não ser oferecido a outra na mesma aba */
export function guardarRascunho(conta: string, { rascunho: r, passo, chave, semResposta, enviado, cidadeAutomatica, lugarDoCep }: RascunhoGuardado): void {
  // Sem o tipo, que é a primeira pergunta, não há o que guardar.
  if (!r.tipo) return;
  const guardado = {
    versao: VERSAO,
    conta,
    passo,
    chave,
    semResposta,
    enviado: enviado?.textos,
    tipo: r.tipo,
    especie: r.especie,
    sexo: r.sexo,
    porte: r.porte,
    nome: r.nome,
    cor: r.cor,
    uf: r.uf,
    cidade: r.cidade,
    cidadeAutomatica,
    lugarDoCep,
    bairro: r.bairro,
    pontoDeReferencia: r.pontoDeReferencia,
    dataDoOcorrido: r.dataDoOcorrido,
    titulo: r.titulo,
    descricao: r.descricao,
    nomeDoContato: r.nomeDoContato,
  };
  try {
    sessionStorage.setItem(ARMAZENAMENTO, JSON.stringify(guardado));
  } catch {
    // Fica sem rascunho.
  }
}

/**
 * O rascunho desta conta, sobre o formulário vazio. O de outra conta, o de formato antigo e o estragado são apagados.
 */
export function lerRascunho(conta: string, vazio: Rascunho): RascunhoGuardado | undefined {
  try {
    const texto = sessionStorage.getItem(ARMAZENAMENTO);
    if (texto === null) return undefined;
    const lido = interpretar(texto, conta, vazio);
    if (!lido) apagarRascunho();
    return lido;
  } catch {
    return undefined;
  }
}

/** Ao publicar e ao sair da conta. */
export function apagarRascunho(): void {
  try {
    sessionStorage.removeItem(ARMAZENAMENTO);
  } catch {
    // Sem armazenamento, não há o que apagar.
  }
}

/** Lança no que não é JSON; quem chama trata como estragado. */
function interpretar(texto: string, conta: string, vazio: Rascunho): RascunhoGuardado | undefined {
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    return undefined;
  }
  if (typeof valor !== 'object' || valor === null) return undefined;
  const g = valor as Record<string, unknown>;
  const passo = PASSOS.find((nome) => nome === g.passo);
  const tipo = tipoSchema.safeParse(g.tipo).data;
  const inteiro =
    g.versao === VERSAO &&
    g.conta === conta &&
    passo &&
    tipo &&
    typeof g.semResposta === 'boolean' &&
    TEXTOS.every((campo) => typeof g[campo] === 'string') &&
    [g.chave, g.titulo, g.enviado].every((opcional) => opcional === undefined || typeof opcional === 'string');
  if (!inteiro) return undefined;

  const textos = Object.fromEntries(TEXTOS.map((campo) => [campo, g[campo]])) as Pick<Rascunho, (typeof TEXTOS)[number]>;
  // A escolha que hoje não existe fica em branco, e Conferir a pede.
  const uf = ufSchema.safeParse(textos.uf).success ? textos.uf : '';
  return {
    passo,
    chave: g.chave as string | undefined,
    semResposta: g.semResposta as boolean,
    cidadeAutomatica: g.cidadeAutomatica === true || undefined,
    lugarDoCep: g.lugarDoCep === true || undefined,
    enviado: g.enviado === undefined ? undefined : { textos: g.enviado as string },
    rascunho: {
      ...vazio,
      ...textos,
      tipo,
      especie: especieSchema.safeParse(g.especie).data,
      sexo: sexoSchema.safeParse(g.sexo).data,
      porte: porteSchema.safeParse(g.porte).data,
      titulo: g.titulo as string | undefined,
      uf,
      cidade: uf && textos.cidade,
      dataDoOcorrido: ehDia(textos.dataDoOcorrido) ? textos.dataDoOcorrido : '',
    },
  };
}

/** `AAAA-MM-DD` de um dia que existe. */
function ehDia(texto: string): boolean {
  const data = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(`${texto}T`);
}

const COM_TEXTO: (Campo & keyof Rascunho)[] = [
  'nome',
  'cor',
  'bairro',
  'pontoDeReferencia',
  'dataDoOcorrido',
  'titulo',
  'descricao',
  'nomeDoContato',
];

/** O que voltou preenchido e hoje não vale, para abrir com o erro no campo. O que falta só é cobrado ao continuar. */
export function errosDoQueVoltou(rascunho: Rascunho, hoje: string): Erros {
  const erros = errosDoRascunho(rascunho, hoje);
  return Object.fromEntries(COM_TEXTO.filter((campo) => rascunho[campo] && erros[campo]).map((campo) => [campo, erros[campo]]));
}
