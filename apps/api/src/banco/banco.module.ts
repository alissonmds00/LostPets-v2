import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { CONFIG, type Config } from '../config.js';

export const BANCO = Symbol('BANCO');
export type Banco = NodePgDatabase;

const CONEXOES = Symbol('CONEXOES');

/** O PostgreSQL cancela a consulta que passar disto (CA-14). */
const LIMITE_DA_CONSULTA_MS = 3_000;
/** Para o banco que nem responde com o cancelamento. Abaixo dos 5 s que o web espera. */
const LIMITE_SEM_RESPOSTA_MS = 4_000;

@Global()
@Module({
  providers: [
    {
      provide: CONEXOES,
      inject: [CONFIG],
      useFactory: (config: Config) => {
        const conexoes = new pg.Pool({
          connectionString: config.DATABASE_URL,
          application_name: 'lost-pets-api',
          statement_timeout: LIMITE_DA_CONSULTA_MS,
          query_timeout: LIMITE_SEM_RESPOSTA_MS,
          // Vale também para a espera por uma conexão livre.
          connectionTimeoutMillis: LIMITE_DA_CONSULTA_MS,
        });
        // Sem este ouvinte, a queda de uma conexão ociosa derruba o processo.
        conexoes.on('error', (erro: Error & { code?: string }) => {
          new Logger('Banco').error(`Conexão ociosa perdida (${erro.code ?? erro.name})`);
        });
        // Uma conexão em uso por uma transação não tem ouvinte algum: a queda dela também derrubaria o processo. O erro
        // já chega a quem espera a consulta.
        conexoes.on('connect', (conexao) => void conexao.on('error', () => {}));
        return conexoes;
      },
    },
    { provide: BANCO, inject: [CONEXOES], useFactory: (conexoes: pg.Pool): Banco => drizzle(conexoes) },
  ],
  exports: [BANCO],
})
export class BancoModule implements OnApplicationShutdown {
  constructor(@Inject(CONEXOES) private readonly conexoes: pg.Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.conexoes.end();
  }
}
