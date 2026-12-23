import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// O `.env` é único e fica na raiz do repositório; variáveis já definidas prevalecem.
const arquivoDeAmbiente = resolve(import.meta.dirname, '../../.env');
if (existsSync(arquivoDeAmbiente)) process.loadEnvFile(arquivoDeAmbiente);

const nextConfig: NextConfig = {
  // O selo de desenvolvimento cobriria a tela nas capturas e na avaliação do protótipo.
  devIndicators: false,
};

export default nextConfig;
