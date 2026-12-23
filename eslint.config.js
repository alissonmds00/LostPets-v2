import { dirname, relative, resolve, sep } from 'node:path';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Níveis dos módulos da API (CLAUDE.md e ADR-0005). Pastas fora desta lista são infraestrutura.
const NIVEIS = {
  contato: 4,
  moderacao: 4,
  alertas: 3,
  anuncios: 2,
  identidade: 1,
  localizacao: 0,
  auditoria: 0,
};

const FONTES_DA_API = resolve(import.meta.dirname, 'apps/api/src');

/** Caminho a partir de `apps/api/src`, já separado em partes. */
const partes = (caminho) => relative(FONTES_DA_API, caminho).split(sep);

/** Um módulo só importa o `index.ts` de um módulo de nível abaixo do seu. */
const fronteiras = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      nivel:
        '"{{origem}}" (nível {{nivelDaOrigem}}) não pode importar "{{alvo}}" (nível {{nivelDoAlvo}}): ' +
        'só módulos de nível abaixo. No sentido contrário, crie uma tarefa na fila (ADR-0005).',
      interior: 'Importe "{{alvo}}" pela interface pública ({{alvo}}/index.js), não pelo interior do módulo.',
    },
  },
  create(context) {
    const origem = partes(context.filename)[0];
    if (!(origem in NIVEIS)) return {};

    function verificar({ source }) {
      if (typeof source?.value !== 'string' || !source.value.startsWith('.')) return;
      const [alvo, ...resto] = partes(resolve(dirname(context.filename), source.value));
      if (alvo === origem || !(alvo in NIVEIS)) return;
      const dados = { origem, alvo, nivelDaOrigem: NIVEIS[origem], nivelDoAlvo: NIVEIS[alvo] };
      if (NIVEIS[alvo] >= NIVEIS[origem]) context.report({ node: source, messageId: 'nivel', data: dados });
      else if (resto.join('/') !== 'index.js') context.report({ node: source, messageId: 'interior', data: dados });
    }

    return {
      ImportDeclaration: verificar,
      ExportNamedDeclaration: verificar,
      ExportAllDeclaration: verificar,
      ImportExpression: verificar,
      TSImportType: verificar,
    };
  },
};

export default defineConfig(
  globalIgnores(['**/dist/', '**/.next/', '**/coverage/', '**/next-env.d.ts', 'apps/web/e2e/.resultados/', '.claude/', '.wf/']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    // O `_` no começo marca o que é ignorado de propósito.
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
  },
  {
    files: ['apps/api/src/**/*.ts'],
    plugins: { 'lost-pets': { rules: { fronteiras } } },
    rules: { 'lost-pets/fronteiras': 'error' },
  },
);
