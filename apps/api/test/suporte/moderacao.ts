// Harness de "Moderação de fotos": o cenário da publicação mais a OpenAI falsa, o worker, o Redis, a fila do
// administrador e o que fica gravado. Os nomes provisórios ficam em `nomes-da-moderacao.ts`.
// O worker, o Redis e a reconciliação ainda não existem: as operações deles, no primeiro bloco, só lançam.
import pg from 'pg';
import { afterAll, expect, inject } from 'vitest';
import type { NovoAnuncio, Resposta } from './ambiente.js';
import type { bancoAnteriorAoEncerramento } from './encerramento.js';
import { MINUTO, PAPEL, usuarioComAceite, type Aparelho, type Usuario } from './identidade.js';
import {
  ACAO_DA_DECISAO,
  ALTURA_DO_CASO,
  CAMINHO,
  COLUNA,
  VARIAVEL,
  type MOTIVO,
  type Verificacao,
} from './nomes-da-moderacao.js';
import { criarOpenAiFalsa, type OpenAiFalsa } from './openai-falsa.js';
import {
  cenarioDePublicacao,
  imagem,
  novoEnvio,
  publicar,
  type Arquivo,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
  type OpcoesDaPublicacao,
} from './publicacao.js';

export * from './nomes-da-moderacao.js';

// O ticket do harness implementa este bloco.

const falta =
  (oQue: string) =>
  (..._argumentos: unknown[]): Promise<never> =>
    Promise.reject(new Error(`pendente: o ticket do harness implementa ${oQue}`));

/** O worker é o outro processo. Os logs dele entram em `cenario.lerLogs()`. */
export const worker = {
  /** Sobe com as mesmas variáveis da API; chamar de novo não faz nada. */
  ligar: falta('ligar o worker') as () => Promise<void>,
  /** Espera a tarefa atual. */
  parar: falta('parar o worker') as () => Promise<void>,
  /** Sem esperar, como em uma queda. A trava da tarefa precisa vencer em poucos segundos nos testes. */
  matar: falta('matar o worker') as () => Promise<void>,
};

export const fila = {
  /** Resolve quando não há tarefa esperando, em andamento nem adiada. */
  aguardar: falta('aguardar a fila esvaziar') as () => Promise<void>,
  /** Os dados de todas as tarefas já criadas, como texto. */
  despejar: falta('ler as tarefas') as () => Promise<string>,
  apagar: falta('apagar as tarefas') as () => Promise<void>,
  /** Cria de novo a última tarefa concluída. */
  repetirUltima: falta('repetir uma tarefa') as () => Promise<void>,
  reconciliar: falta('disparar a reconciliação') as () => Promise<void>,
};

export const redis = {
  derrubar: falta('derrubar o Redis') as () => Promise<void>,
  /** Mantém a conexão e não responde. */
  silenciar: falta('silenciar o Redis') as () => Promise<void>,
  restaurar: falta('restaurar o Redis') as () => Promise<void>,
};

/** A configuração do worker, como `lerConfig`: lança `ErroDeConfiguracao`. */
export const lerConfigDoWorker = falta('ler a configuração do worker') as (
  variaveis: Record<string, string>,
) => Promise<unknown>;

/** Como `bancoAnteriorAoEncerramento`, parado em `0015_pedido_de_contato`. */
export const bancoAnteriorAModeracao = falta('o banco anterior a esta feature') as typeof bancoAnteriorAoEncerramento;

// Fim do que falta.

export const CHAVE_DA_OPENAI = 'chave-ficticia-sentinela-da-openai';

let openai: Promise<OpenAiFalsa> | undefined;
let conexoes: pg.Pool | undefined;
const banco = () => (conexoes ??= new pg.Pool({ connectionString: inject('urlDoBanco') }));

afterAll(async () => {
  await (await openai)?.fechar();
  await conexoes?.end();
  openai = undefined;
  conexoes = undefined;
});

export interface CenarioDeModeracao {
  cenario: CenarioDePublicacao;
  openai: OpenAiFalsa;
  /** O anunciante. */
  dono: Usuario;
}

export async function cenarioDeModeracao(opcoes: OpcoesDaPublicacao = {}): Promise<CenarioDeModeracao> {
  const falsa = await (openai ??= criarOpenAiFalsa());
  falsa.reiniciar();
  const cenario = await cenarioDePublicacao({
    ...opcoes,
    variaveis: {
      [VARIAVEL.openaiUrl]: falsa.url,
      [VARIAVEL.openaiChave]: CHAVE_DA_OPENAI,
      [VARIAVEL.openaiPrazo]: '2000',
      [VARIAVEL.atrasoEntreTentativas]: '50',
      ...opcoes.variaveis,
    },
  });
  await worker.ligar();
  return { cenario, openai: falsa, dono: await usuarioComAceite(cenario) };
}

// Publicar e acompanhar.

/** Larguras que não são as de um caso: cada uma identifica a sua foto no que a OpenAI recebeu. */
export const COMUM = { primeira: 201, segunda: 202, terceira: 203, quarta: 204, quinta: 205 } as const;

export const foto = (largura: number): Promise<Arquivo> => imagem({ largura, altura: ALTURA_DO_CASO });

export async function publicarCom(aparelho: Aparelho, ...larguras: number[]): Promise<string> {
  return publicar(aparelho, await novoEnvio({}, { fotos: await Promise.all(larguras.map(foto)) }));
}

export const largurasRecebidas = (falsa: OpenAiFalsa) =>
  falsa
    .recebidos()
    .map(({ largura }) => largura)
    .sort((a, b) => a - b);

export interface FotoGravada {
  id: string;
  chave: string;
  verificacao: Verificacao;
}

export async function lerFotosVerificadas(anuncioId: string): Promise<FotoGravada[]> {
  const { rows } = await banco().query<FotoGravada>(
    `SELECT id, chave, ${COLUNA.verificacao} AS verificacao FROM anuncio_foto WHERE anuncio_id = $1 ORDER BY ordem`,
    [anuncioId],
  );
  return rows;
}

export const verificacoesDe = async (id: string) => (await lerFotosVerificadas(id)).map((f) => f.verificacao);

export async function lerSituacao(id: string): Promise<{ estado: string; publicadoEm: string; desde: Date | null }> {
  const { rows } = await banco().query<{ estado: string; publicadoEm: Date; desde: Date | null }>(
    `SELECT estado, publicado_em AS "publicadoEm", ${COLUNA.emAnaliseDesde} AS desde FROM anuncio WHERE id = $1`,
    [id],
  );
  const { estado, publicadoEm, desde } = rows[0]!;
  return { estado, publicadoEm: publicadoEm.toISOString(), desde };
}

export const esperarEstado = (id: string, estado: string) =>
  expect.poll(async () => (await lerSituacao(id)).estado, { timeout: 20_000 }).toBe(estado);

export const esperarVerificacoes = (id: string, ...verificacoes: Verificacao[]) =>
  expect.poll(() => verificacoesDe(id), { timeout: 20_000 }).toEqual(verificacoes);

export const esperarChamadas = (falsa: OpenAiFalsa, quantas: number) =>
  expect.poll(() => falsa.recebidos().length, { timeout: 20_000 }).toBe(quantas);

// O que o público vê. PROVISÓRIO: no detalhe, cada foto é `{ url, coberta }`; na lista, `fotoPrincipalCoberta`.

export interface DetalheComCobertura {
  fotos: { url: string; coberta: boolean }[];
}
export interface ListaComCobertura {
  itens: { id: string; fotoPrincipal: string; fotoPrincipalCoberta: boolean }[];
}

export const idsPublicos = async (cenario: CenarioDePublicacao) =>
  (await cenario.get('/anuncios')).json<ListaComCobertura>().itens.map((item) => item.id);

export async function detalhePublico(cenario: CenarioDePublicacao, id: string): Promise<DetalheComCobertura> {
  const resposta = await cenario.get(`/anuncios/${id}`);
  expect(resposta.status).toBe(200);
  return resposta.json<DetalheComCobertura>();
}

// Preparar por SQL.

export async function recuarEntrada(anuncioId: string, ms: number): Promise<void> {
  await gravarEntrada(anuncioId, new Date(Date.now() - ms).toISOString());
}

export async function gravarEntrada(anuncioId: string, instante: string): Promise<void> {
  await banco().query(`UPDATE anuncio SET ${COLUNA.emAnaliseDesde} = $2 WHERE id = $1`, [anuncioId, instante]);
}

export async function gravarVerificacoes(anuncioId: string, verificacoes: Verificacao[]): Promise<void> {
  for (const [i, verificacao] of verificacoes.entries()) {
    await banco().query(`UPDATE anuncio_foto SET ${COLUNA.verificacao} = $3 WHERE anuncio_id = $1 AND ordem = $2`, [
      anuncioId,
      i + 1,
      verificacao,
    ]);
  }
}

/** Aponta as fotos do anúncio para um arquivo que não existe, ou de volta. */
export async function trocarChave(fotoId: string, chave: string): Promise<void> {
  await banco().query('UPDATE anuncio_foto SET chave = $2 WHERE id = $1', [fotoId, chave]);
}

/** Um anúncio Em análise há `ha` milissegundos, sem tarefa nem arquivo: uma foto por resultado dado. */
export async function gravarEmAnalise(
  cenario: CenarioDePublicacao,
  contaId: string,
  verificacoes: Verificacao[],
  ha = 0,
  parcial: Partial<NovoAnuncio> = {},
): Promise<{ id: string; fotos: string[] }> {
  const id = await cenario.inserirAnuncioDe(contaId, {
    ...parcial,
    estado: 'em_analise',
    fotos: verificacoes.map((_, i) => ({ ordem: i + 1, chave: `testes/moderacao-${i + 1}.jpg` })),
  });
  await gravarVerificacoes(id, verificacoes);
  await recuarEntrada(id, ha);
  return { id, fotos: (await lerFotosVerificadas(id)).map((f) => f.id) };
}

/** Passou dos 10 minutos: sem foto retida, já é "Verificação atrasada". */
export const ATRASADO = 11 * MINUTO;

// A fila do administrador e as decisões.

export interface ItemDaFila {
  id: string;
  tipo: string;
  titulo: string;
  descricao: string;
  bairro: string;
  cidade: string;
  uf: string;
  fotos: { id: string; url: string; verificacao: Verificacao }[];
  motivo: (typeof MOTIVO)[keyof typeof MOTIVO];
  emAnaliseDesde: string;
}

export interface PaginaDaFila {
  itens: ItemDaFila[];
  proximoCursor?: string;
}

export async function administrador(cenario: CenarioDePublicacao): Promise<Usuario> {
  const usuario = await usuarioComAceite(cenario, { nome: 'Adalberto Moderador' });
  await cenario.concederPapelDeAdministrador(usuario.conta.id);
  return usuario;
}

export async function retirarPapel(contaId: string): Promise<void> {
  await banco().query('UPDATE conta SET papel = $2 WHERE id = $1', [contaId, PAPEL.usuario]);
}

/** Cópias do anúncio dado, com as fotos, direto no banco (RNF-35). */
export async function multiplicar(anuncioId: string, copias: number): Promise<void> {
  await banco().query(
    `WITH novos AS (
       INSERT INTO anuncio
       SELECT (jsonb_populate_record(a, jsonb_build_object('id', gen_random_uuid()))).*
         FROM anuncio a, generate_series(1, $2::int)
        WHERE a.id = $1
       RETURNING id
     )
     INSERT INTO anuncio_foto
     SELECT (jsonb_populate_record(f, jsonb_build_object('id', gen_random_uuid(), 'anuncio_id', novos.id))).*
       FROM anuncio_foto f, novos
      WHERE f.anuncio_id = $1`,
    [anuncioId, copias],
  );
}

export function pedirFila(aparelho: Aparelho, pedido: { cursor?: string; limite?: number | string } = {}) {
  const parametros = new URLSearchParams();
  if (pedido.cursor !== undefined) parametros.set('cursor', pedido.cursor);
  if (pedido.limite !== undefined) parametros.set('limite', String(pedido.limite));
  const texto = parametros.toString();
  return aparelho.get(texto ? `${CAMINHO.fila}?${texto}` : CAMINHO.fila);
}

export async function lerFila(aparelho: Aparelho, pedido?: { cursor?: string }): Promise<PaginaDaFila> {
  const resposta = await pedirFila(aparelho, pedido);
  expect(resposta.status).toBe(200);
  return resposta.json<PaginaDaFila>();
}

export const pedirQuantidade = (aparelho: Aparelho) => aparelho.get(CAMINHO.quantidade);

export const liberar = (aparelho: Aparelho, id: string, fotos: unknown) =>
  aparelho.enviarJson('POST', CAMINHO.liberar(id), { fotos });

export const suspender = (aparelho: Aparelho, id: string, fotos: unknown) =>
  aparelho.enviarJson('POST', CAMINHO.suspender(id), { fotos });

export const semCobrir = (fotos: string[]) => fotos.map((id) => ({ id, coberta: false }));

export function esperarRecusa(resposta: Resposta, status: number, codigo: string): void {
  expect(resposta.status).toBe(status);
  expect(resposta.json<CorpoDeRecusa>().codigo).toBe(codigo);
}

export async function registrosDeDecisao(cenario: CenarioDePublicacao) {
  const acoes: string[] = Object.values(ACAO_DA_DECISAO);
  return (await cenario.lerRegistros()).filter((registro) => acoes.includes(registro.acao));
}

/**
 * Dois pedidos presos na linha do anúncio, o primeiro na frente, soltos juntos. Devolve as respostas na ordem dos
 * pedidos.
 */
export async function emFila(
  cenario: CenarioDePublicacao,
  id: string,
  primeiro: () => Promise<Resposta>,
  segundo: () => Promise<Resposta>,
): Promise<[Resposta, Resposta]> {
  const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'em_analise');
  const pedidos: Promise<Resposta>[] = [];
  try {
    pedidos.push(primeiro());
    await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
    pedidos.push(segundo());
    await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(2);
  } finally {
    await confirmar();
  }
  return (await Promise.all(pedidos)) as [Resposta, Resposta];
}
