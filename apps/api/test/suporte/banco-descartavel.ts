import { PostgreSqlContainer } from '@testcontainers/postgresql';
import type { TestProject } from 'vitest/node';
import { aplicarMigrations } from '../../src/banco/migrar.js';

declare module 'vitest' {
  export interface ProvidedContext {
    urlDoBanco: string;
  }
}

/** Um PostGIS por execução, com as migrations aplicadas. Os testes o recebem por `inject('urlDoBanco')`. */
export default async function setup(projeto: TestProject) {
  // A mesma imagem do compose.yaml.
  const banco = await new PostgreSqlContainer('postgis/postgis:18-3.6-alpine').start();
  await aplicarMigrations(banco.getConnectionUri());
  projeto.provide('urlDoBanco', banco.getConnectionUri());
  return async () => {
    await banco.stop();
  };
}
