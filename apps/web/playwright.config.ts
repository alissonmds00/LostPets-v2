import { defineConfig, devices } from '@playwright/test';

// O sistema inteiro sobe e desce em `globalSetup` (compose.e2e.yaml).
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/suporte/preparacao.ts',
  outputDir: './e2e/.resultados',
  // Os testes preparam o mesmo banco.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    // Nenhum teste sai para o Google real.
    launchOptions: { args: ['--host-resolver-rules=MAP accounts.google.com 127.0.0.1:9'] },
  },
  projects: [
    {
      // Prioridade da spec: 390 px.
      name: 'celular',
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'desktop',
      testMatch: /fluxos\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
});
