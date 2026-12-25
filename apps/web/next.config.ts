import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// O `.env` é único e fica na raiz do repositório; variáveis já definidas prevalecem.
const arquivoDeAmbiente = resolve(import.meta.dirname, '../../.env');
if (existsSync(arquivoDeAmbiente)) process.loadEnvFile(arquivoDeAmbiente);

const nextConfig: NextConfig = {
  // O selo de desenvolvimento cobriria a tela nas capturas.
  devIndicators: false,
  // Em desenvolvimento, o Next escreveria no terminal os argumentos das ações, como a senha (CA-35).
  logging: { serverFunctions: false },
  // Só a imagem Docker usa a saída reduzida: no Windows, montá-la exige permissão para criar links.
  ...(process.env.NEXT_SAIDA_REDUZIDA === '1' && {
    output: 'standalone',
    outputFileTracingRoot: resolve(import.meta.dirname, '../..'),
  }),
};

export default nextConfig;
