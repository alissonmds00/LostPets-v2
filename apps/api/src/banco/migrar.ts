import { resolve } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { configDoBancoSchema, lerConfigOuEncerrar } from '../config.js';

// O mesmo caminho relativo vale a partir de `src/banco` e de `dist/banco`.
const PASTA = resolve(import.meta.dirname, '../../drizzle');

export async function aplicarMigrations(urlDoBanco: string): Promise<void> {
  const conexao = new pg.Client({ connectionString: urlDoBanco });
  await conexao.connect();
  try {
    await migrate(drizzle(conexao), { migrationsFolder: PASTA });
  } finally {
    await conexao.end();
  }
}

if (import.meta.main) {
  await aplicarMigrations(lerConfigOuEncerrar(configDoBancoSchema).DATABASE_URL);
  console.log('Migrations aplicadas.');
}
