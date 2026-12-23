import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { CONFIG, type Config } from '../config.js';

export const BANCO = Symbol('BANCO');
export type Banco = NodePgDatabase;

const CONEXOES = Symbol('CONEXOES');

@Global()
@Module({
  providers: [
    {
      provide: CONEXOES,
      inject: [CONFIG],
      useFactory: (config: Config) => {
        const conexoes = new pg.Pool({ connectionString: config.DATABASE_URL });
        // Sem este ouvinte, a queda de uma conexão ociosa derruba o processo.
        conexoes.on('error', (erro: Error & { code?: string }) => {
          new Logger('Banco').error(`Conexão ociosa perdida (${erro.code ?? erro.name})`);
        });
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
