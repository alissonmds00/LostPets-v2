// Harness de "Contato e auditoria": pedir e rever o contato, "Quem pediu o contato", a contagem e o que fica gravado.
// Os caminhos, os nomes de campo, tabela e coluna, a ação de auditoria e os códigos ficam só no primeiro bloco deste
// arquivo; os nomes das variáveis de ambiente estão em `ambiente.ts`.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, expect, inject } from 'vitest';
import { CONTATO_SENTINELA, type Contato, type NovoAnuncio, type Resposta } from './ambiente.js';
import { DIA, HORA, usuarioComAceite, type Aparelho, type Usuario } from './identidade.js';
import {
  cenarioDePublicacao,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
  type OpcoesDaPublicacao,
} from './publicacao.js';

// SUPOSTOS: a spec não fixa estes valores. O ticket que os definir ajusta aqui.

/** POST: pede o contato ou, se já há pedido, só o devolve. */
const caminhoDoContato = (id: string) => `/anuncios/${id}/contato`;
/** GET: se a conta já pediu. Nunca traz o contato. */
const caminhoDoPedidoFeito = (id: string) => `/anuncios/${id}/contato/pedido`;
/** GET com `cursor` e `limite`. */
const caminhoDeQuemPediu = (id: string) => `/conta/anuncios/${id}/pedidos`;
/** GET com um `anuncio` por identificador. */
const CAMINHO_DA_CONTAGEM = '/conta/pedidos-de-contato';
const PARAMETRO_DO_ANUNCIO = 'anuncio';

/** A resposta de "saber se já pediu" é `{ jaPediu }`. */
export const CAMPO_JA_PEDIU = 'jaPediu';
/** A resposta da contagem é `{ quantidades: { <id do anúncio>: número } }`. */
export const CAMPO_DAS_QUANTIDADES = 'quantidades';
/** Na recusa pelo limite, o instante ISO, como no limite de publicações. */
export const CAMPO_DA_PROXIMA_VAGA = 'proximaVaga';
export const CODIGO = { limite: 'limite_de_contatos', proprioAnuncio: 'anuncio_proprio' } as const;

const TABELA = 'pedido_de_contato';
const COLUNA = { anuncio: 'anuncio_id', conta: 'conta_id', momento: 'pedido_em' } as const;
export const ACAO_DE_PEDIDO = 'contato_pedido';

/** A versão dos termos anterior à desta feature. */
export const VERSAO_ANTERIOR_DOS_TERMOS = '2026-12-25';

/** Um item de "Quem pediu o contato": o primeiro nome ou a indicação de conta excluída, e o momento. */
export type ItemDePedido = { pedidoEm: string } & ({ primeiroNome: string } | { contaExcluida: true });

export interface PaginaDePedidos {
  itens: ItemDePedido[];
  proximoCursor?: string;
}

// Fim dos supostos.

export interface PedidoGravado {
  anuncioId: string;
  contaId: string | null;
  pedidoEm: Date;
}

export const pedirContato = (aparelho: Aparelho, id: string): Promise<Resposta> =>
  aparelho.enviarJson('POST', caminhoDoContato(id), {});

export const saberSeJaPediu = (aparelho: Aparelho, id: string): Promise<Resposta> =>
  aparelho.get(caminhoDoPedidoFeito(id));

export function pedirQuemPediu(
  aparelho: Aparelho,
  id: string,
  { cursor, limite }: { cursor?: string; limite?: number | string } = {},
): Promise<Resposta> {
  const parametros = new URLSearchParams();
  if (cursor !== undefined) parametros.set('cursor', cursor);
  if (limite !== undefined) parametros.set('limite', String(limite));
  const texto = parametros.toString();
  return aparelho.get(texto ? `${caminhoDeQuemPediu(id)}?${texto}` : caminhoDeQuemPediu(id));
}

export async function quemPediu(
  aparelho: Aparelho,
  id: string,
  pedido?: { cursor?: string; limite?: number },
): Promise<PaginaDePedidos> {
  const resposta = await pedirQuemPediu(aparelho, id, pedido);
  expect(resposta.status).toBe(200);
  return resposta.json<PaginaDePedidos>();
}

export function pedirContagem(aparelho: Aparelho, ids: string[]): Promise<Resposta> {
  const parametros = new URLSearchParams(ids.map((id): [string, string] => [PARAMETRO_DO_ANUNCIO, id]));
  const texto = parametros.toString();
  return aparelho.get(texto ? `${CAMINHO_DA_CONTAGEM}?${texto}` : CAMINHO_DA_CONTAGEM);
}

/** 200 com o nome e o número, e nada mais. */
export function esperarContato(resposta: Resposta, contato: Contato = CONTATO_SENTINELA): void {
  expect(resposta.status).toBe(200);
  expect(resposta.json()).toEqual(contato);
}

export function esperarSemContato(resposta: Resposta, contato: Contato = CONTATO_SENTINELA): void {
  expect(resposta.texto).not.toContain(contato.nome);
  expect(resposta.texto).not.toContain(contato.whatsapp.slice(-9));
}

export function esperarRecusa(resposta: Resposta, status: number, codigo: string): void {
  expect(resposta.status).toBe(status);
  expect(resposta.json<CorpoDeRecusa>().codigo).toBe(codigo);
  esperarSemContato(resposta);
}

/** 429 com o código próprio e, se dado, o instante exato em que a conta poderá pedir de novo. */
export function esperarNoLimite(resposta: Resposta, proximaVaga?: number): void {
  esperarRecusa(resposta, 429, CODIGO.limite);
  const vaga = Date.parse(resposta.json<Record<string, string>>()[CAMPO_DA_PROXIMA_VAGA]!);
  if (proximaVaga === undefined) expect(vaga).toBeGreaterThan(Date.now());
  else expect(vaga).toBe(proximaVaga);
}

export const instanteAtras = (ms: number): string => new Date(Date.now() - ms).toISOString();
export const HA_UMA_HORA = () => instanteAtras(HORA);
export const haDias = (dias: number) => instanteAtras(dias * DIA);

let conexoes: pg.Pool | undefined;
const bancoDosTestes = () => (conexoes ??= new pg.Pool({ connectionString: inject('urlDoBanco') }));

afterAll(async () => {
  await conexoes?.end();
  conexoes = undefined;
});

/** SQL direto: um pedido no momento dado. Propaga a recusa do PostgreSQL. */
export async function gravarPedido(contaId: string | null, anuncioId: string, pedidoEm = HA_UMA_HORA()): Promise<void> {
  await bancoDosTestes().query(
    `INSERT INTO ${TABELA} (${COLUNA.anuncio}, ${COLUNA.conta}, ${COLUNA.momento}) VALUES ($1, $2, $3)`,
    [anuncioId, contaId, pedidoEm],
  );
}

/** Do mais antigo ao mais novo. */
export async function lerPedidos(): Promise<PedidoGravado[]> {
  const { rows } = await bancoDosTestes().query<PedidoGravado>(
    `SELECT ${COLUNA.anuncio} AS "anuncioId", ${COLUNA.conta} AS "contaId", ${COLUNA.momento} AS "pedidoEm"
       FROM ${TABELA} ORDER BY ${COLUNA.momento}`,
  );
  return rows;
}

export async function registrosDePedido(cenario: CenarioDePublicacao) {
  return (await cenario.lerRegistros()).filter((registro) => registro.acao === ACAO_DE_PEDIDO);
}

/** SQL direto: contas com esses nomes, sem passar pelo login. Para encher "Quem pediu o contato". */
export async function gravarContas(nomes: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const nome of nomes) {
    const { rows } = await bancoDosTestes().query<{ id: string }>(
      `INSERT INTO conta (nome, email, email_verificado, criada_em, atualizada_em)
       VALUES ($1, $2, true, now(), now()) RETURNING id`,
      [nome, `pessoa-${randomUUID()}@exemplo.test`],
    );
    ids.push(rows[0]!.id);
  }
  return ids;
}

export async function renomearConta(contaId: string, nome: string): Promise<void> {
  await bancoDosTestes().query('UPDATE conta SET nome = $2 WHERE id = $1', [contaId, nome]);
}

export async function trocarContato(anuncioId: string, { nome, whatsapp }: Contato): Promise<void> {
  await bancoDosTestes().query('UPDATE anuncio_contato SET nome = $2, whatsapp = $3 WHERE anuncio_id = $1', [
    anuncioId,
    nome,
    whatsapp,
  ]);
}

/** Um anúncio da conta com o contato sentinela. */
export async function anuncioComContato(
  cenario: CenarioDePublicacao,
  donoId: string,
  parcial: Partial<NovoAnuncio> = {},
): Promise<string> {
  const id = await cenario.inserirAnuncioDe(donoId, parcial);
  await cenario.inserirContato(id, CONTATO_SENTINELA);
  return id;
}

/** Um pedido já feito para cada instante, cada um em um anúncio novo do dono. Devolve os anúncios. */
export async function pedidosAnteriores(
  cenario: CenarioDePublicacao,
  contaId: string,
  donoId: string,
  instantes: string[],
): Promise<string[]> {
  const ids: string[] = [];
  for (const instante of instantes) {
    const id = await anuncioComContato(cenario, donoId);
    await gravarPedido(contaId, id, instante);
    ids.push(id);
  }
  return ids;
}

export interface CenarioDeContato {
  cenario: CenarioDePublicacao;
  dono: Usuario;
  interessado: Usuario;
  /** Anúncio Ativo do dono, com o contato sentinela. */
  id: string;
}

export async function cenarioDeContato(
  parcial: Partial<NovoAnuncio> = {},
  opcoes: OpcoesDaPublicacao = {},
): Promise<CenarioDeContato> {
  const cenario = await cenarioDePublicacao(opcoes);
  const dono = await usuarioComAceite(cenario);
  const interessado = await usuarioComAceite(cenario, { nome: 'Quitéria Passarinho' });
  const id = await anuncioComContato(cenario, dono.conta.id, parcial);
  return { cenario, dono, interessado, id };
}
