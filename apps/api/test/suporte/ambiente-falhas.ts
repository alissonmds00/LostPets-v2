// Operações do harness que simulam o banco (CA-13, CA-14, CA-19, CA-45) e o armazenamento (CA-45) lentos ou fora do ar.
// A API fala com cada um por um proxy TCP: derrubá-lo não afeta os outros testes nem as leituras deles.
import { once } from 'node:events';
import { connect, createServer, type AddressInfo, type Socket } from 'node:net';
import type { Ambiente, ContextoDoAmbiente } from './ambiente.js';

type OperacoesDeFalha = Pick<
  Ambiente,
  | 'derrubarBanco'
  | 'silenciarBanco'
  | 'perderRespostaDoCommit'
  | 'restaurarBanco'
  | 'bloquearLeituraDeAnuncios'
  | 'bloquearGravacaoDeAnuncios'
  | 'contarConsultasEmAndamento'
  | 'contarConsultasBloqueadas'
  | 'cancelarConsultasBloqueadas'
  | 'derrubarArmazenamento'
  | 'silenciarArmazenamento'
  | 'falharArmazenamentoDepoisDe'
  | 'restaurarArmazenamento'
>;

/** O começo de cada foto enviada ao armazenamento: o cliente manda os cabeçalhos no início de um pedaço. */
const ENVIO_DE_FOTO = /^PUT /;
/** A confirmação da transação, na mensagem do protocolo do PostgreSQL. */
const COMMIT = /commit\0/;

export interface Proxy {
  url: string;
  /** Recusa conexões novas e corta as abertas. */
  derrubar(): Promise<void>;
  /** Mantém as conexões abertas, sem entregar nada em nenhum sentido. */
  silenciar(): void;
  /** Deixa passar `quantos` pedidos que casam com `padrao` e corta a conexão dos seguintes, sem entregá-los. */
  cortarDepoisDe(quantos: number, padrao: RegExp): void;
  /** Entrega o pedido que casa com `padrao` e corta a conexão quando a resposta chega, sem repassá-la. */
  perderRespostaDe(padrao: RegExp): void;
  /** Volta ao normal, qualquer que seja a falha. */
  restaurar(): Promise<void>;
  fechar(): Promise<void>;
}

export async function criarProxy(urlDoDestino: string): Promise<Proxy> {
  const destino = new URL(urlDoDestino);
  const conexoes = new Set<Socket>();
  let mudo = false;
  let corte: { restam: number; padrao: RegExp } | undefined;
  let perda: RegExp | undefined;
  const servidor = createServer((entrada) => {
    const saida = connect(Number(destino.port), destino.hostname);
    let semResposta = false;
    for (const [origem, outra] of [[entrada, saida], [saida, entrada]] as const) {
      conexoes.add(origem);
      origem.on('error', () => {});
      origem.on('close', () => {
        conexoes.delete(origem);
        outra.destroy();
      });
      origem.on('data', (dados) => {
        if (mudo) return;
        if (origem === entrada) {
          const texto = dados.toString('latin1');
          if (corte?.padrao.test(texto) && corte.restam-- <= 0) return void entrada.destroy();
          if (perda?.test(texto)) semResposta = true;
        } else if (semResposta) {
          return void entrada.destroy();
        }
        outra.write(dados);
      });
    }
  });

  async function escutar(porta: number) {
    servidor.listen(porta, '127.0.0.1');
    await once(servidor, 'listening');
  }

  async function derrubar() {
    if (!servidor.listening) return;
    const fechado = once(servidor, 'close');
    servidor.close();
    for (const conexao of conexoes) conexao.destroy();
    await fechado;
  }

  await escutar(0);
  const { port } = servidor.address() as AddressInfo;
  const url = new URL(urlDoDestino);
  url.hostname = '127.0.0.1';
  url.port = String(port);

  return {
    url: url.toString(),
    derrubar,
    silenciar() {
      mudo = true;
    },
    cortarDepoisDe(quantos, padrao) {
      corte = { restam: quantos, padrao };
    },
    perderRespostaDe(padrao) {
      perda = padrao;
    },
    async restaurar() {
      // Uma conexão que perdeu bytes não serve mais.
      for (const conexao of conexoes) conexao.destroy();
      mudo = false;
      corte = undefined;
      perda = undefined;
      if (!servidor.listening) await escutar(port);
    },
    fechar: derrubar,
  };
}

export function operacoesDeFalha({ banco, proxy, proxyDoArmazenamento }: ContextoDoAmbiente): OperacoesDeFalha {
  async function bloquearAnuncios(modo: 'ACCESS EXCLUSIVE' | 'EXCLUSIVE') {
    const conexao = await banco.connect();
    await conexao.query('BEGIN');
    await conexao.query(`LOCK TABLE anuncio IN ${modo} MODE`);
    return async () => {
      await conexao.query('ROLLBACK');
      conexao.release();
    };
  }

  async function contarConsultas(condicao: string) {
    const { rows } = await banco.query<{ total: number }>(
      `SELECT count(*)::int AS total FROM pg_stat_activity
       WHERE datname = current_database() AND application_name = 'lost-pets-api' AND ${condicao}`,
    );
    return rows[0]!.total;
  }

  return {
    derrubarBanco: () => proxy.derrubar(),
    silenciarBanco: async () => proxy.silenciar(),
    perderRespostaDoCommit: async () => proxy.perderRespostaDe(COMMIT),
    restaurarBanco: () => proxy.restaurar(),

    derrubarArmazenamento: () => proxyDoArmazenamento.derrubar(),
    silenciarArmazenamento: async () => proxyDoArmazenamento.silenciar(),
    falharArmazenamentoDepoisDe: async (quantas) => proxyDoArmazenamento.cortarDepoisDe(quantas, ENVIO_DE_FOTO),
    restaurarArmazenamento: () => proxyDoArmazenamento.restaurar(),

    bloquearLeituraDeAnuncios: () => bloquearAnuncios('ACCESS EXCLUSIVE'),
    bloquearGravacaoDeAnuncios: () => bloquearAnuncios('EXCLUSIVE'),
    contarConsultasEmAndamento: () => contarConsultas(`state <> 'idle'`),
    contarConsultasBloqueadas: () => contarConsultas(`wait_event_type = 'Lock'`),
    async cancelarConsultasBloqueadas() {
      const { rows } = await banco.query(
        `SELECT pg_cancel_backend(pid) FROM pg_stat_activity
         WHERE datname = current_database() AND application_name = 'lost-pets-api' AND wait_event_type = 'Lock'`,
      );
      return rows.length;
    },
  };
}
