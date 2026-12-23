import { defineConfig, devices } from '@playwright/test';

// Sem `webServer`: hoje todos os testes estão pendentes e rodam sem nada no ar.
// TODO(walking skeleton): subir banco, API, proxy de falhas e as duas instâncias do web
// (com e sem a faixa de demonstração) e instalar o navegador (`playwright install chromium`).
export default defineConfig({
  testDir: './e2e',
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
