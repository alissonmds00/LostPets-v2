// Operações do harness que simulam banco lento ou fora do ar (CA-13, CA-14, CA-19).
// A API fala com o banco por um proxy TCP: derrubá-lo não afeta o PostGIS dos outros testes.
import { once } from 'node:events';
import { connect, createServer, type AddressInfo, type Socket } from 'node:net';
import type { Ambiente, ContextoDoAmbiente } from './ambiente.js';

type OperacoesDeFalha = Pick<
  Ambiente,
  | 'derrubarBanco'
  | 'silenciarBanco'
  | 'restaurarBanco'
  | 'bloquearLeituraDeAnuncios'
  | 'contarConsultasEmAndamento'
>;

export interface ProxyDoBanco {
  url: string;
  /** Recusa conexões novas e corta as abertas. */
  derrubar(): Promise<void>;
  /** Mantém as conexões abertas, sem entregar nada em nenhum sentido. */
  silenciar(): void;
  restaurar(): Promise<void>;
  fechar(): Promise<void>;
}

export async function criarProxyDoBanco(urlDoBanco: string): Promise<ProxyDoBanco> {
  const destino = new URL(urlDoBanco);
  const conexoes = new Set<Socket>();
  let mudo = false;
  const servidor = createServer((entrada) => {
    const saida = connect(Number(destino.port), destino.hostname);
    for (const [origem, outra] of [[entrada, saida], [saida, entrada]] as const) {
      conexoes.add(origem);
      origem.on('error', () => {});
      origem.on('close', () => {
        conexoes.delete(origem);
        outra.destroy();
      });
      origem.on('data', (dados) => {
        if (!mudo) outra.write(dados);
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
  const url = new URL(urlDoBanco);
  url.hostname = '127.0.0.1';
  url.port = String(port);

  return {
    url: url.toString(),
    derrubar,
    silenciar() {
      mudo = true;
    },
    async restaurar() {
      // Uma conexão que perdeu bytes não serve mais.
      for (const conexao of conexoes) conexao.destroy();
      mudo = false;
      if (!servidor.listening) await escutar(port);
    },
    fechar: derrubar,
  };
}

export function operacoesDeFalha({ banco, proxy }: ContextoDoAmbiente): OperacoesDeFalha {
  return {
    derrubarBanco: () => proxy.derrubar(),
    silenciarBanco: async () => proxy.silenciar(),
    restaurarBanco: () => proxy.restaurar(),

    async bloquearLeituraDeAnuncios() {
      const conexao = await banco.connect();
      await conexao.query('BEGIN');
      await conexao.query('LOCK TABLE anuncio IN ACCESS EXCLUSIVE MODE');
      return async () => {
        await conexao.query('ROLLBACK');
        conexao.release();
      };
    },

    async contarConsultasEmAndamento() {
      const { rows } = await banco.query<{ total: number }>(
        `SELECT count(*)::int AS total FROM pg_stat_activity
         WHERE datname = current_database() AND application_name = 'lost-pets-api' AND state <> 'idle'`,
      );
      return rows[0]!.total;
    },
  };
}
