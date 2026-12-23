import { defineConfig } from 'drizzle-kit';

// `pnpm exec drizzle-kit generate --name <nome>` cria a próxima migration a partir dos esquemas.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/*/esquema.ts',
  out: './drizzle',
  extensionsFilters: ['postgis'],
});
