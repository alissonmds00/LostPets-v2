// Contas e sessões nos testes de navegador: gravadas no banco de teste, sem passar pelo Google.
// TODO(#36): `gravarConta` e `entrarPeloBanco`. Nenhum teste chega a chamá-las enquanto estiver pendente.
import type { BrowserContext, Page, Route } from '@playwright/test';
import pg from 'pg';
import { endereco, sistemaLimpo, type Sistema } from './sistema.js';

export interface ContaDeTeste {
  nome?: string;
  /** Sem ela, a conta só tem a credencial do Google. */
  senha?: string;
  aceitouTermos?: boolean;
}

export interface ContaGravada {
  id: string;
  email: string;
  nome: string;
}

export interface SistemaComContas extends Sistema {
  gravarConta(dados?: ContaDeTeste): Promise<ContaGravada>;
  /** Grava uma sessão do Google feita agora e põe o cookie dela no navegador. */
  entrarPeloBanco(contexto: BrowserContext, contaId: string): Promise<void>;
  /**
   * Com a página em Entrar, toca em "Entrar com o Google" e volta ao sistema com o cancelamento,
   * sem sair para o Google real.
   */
  cancelarNoGoogle(page: Page): Promise<void>;
}

/** O endereço público da API, o mesmo do `compose.e2e.yaml`. */
const URL_DA_API = 'http://localhost:3001';

let banco: pg.Pool | undefined;

/** Banco vazio, inclusive contas e sessões, e API normal. */
export async function sistemaComContas(): Promise<SistemaComContas> {
  const base = await sistemaLimpo();
  banco ??= new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true });
  const conexoes = banco;
  const semEsseTanto = async () => {
    throw new Error('TODO(#36): contas e sessões gravadas pelo E2E');
  };
  const sistema: SistemaComContas = {
    ...base,
    async limpar() {
      await base.limpar();
      // O banco recusa esvaziar a auditoria: o gatilho é desligado na mesma transação (a do comando inteiro).
      await conexoes.query(`
        ALTER TABLE registro_de_auditoria DISABLE TRIGGER USER;
        TRUNCATE conta, credencial, sessao, aceite, registro_de_auditoria;
        ALTER TABLE registro_de_auditoria ENABLE TRIGGER USER;
      `);
    },
    gravarConta: semEsseTanto,
    entrarPeloBanco: semEsseTanto,
    cancelarNoGoogle,
  };
  await sistema.limpar();
  return sistema;
}

/**
 * A ida ao Google é respondida pela API de verdade, e só o redirecionamento é trocado: em vez do Google, o navegador
 * vai direto ao retorno, como quando a pessoa cancela. Redirecionamentos não passam por `page.route`, por isso a troca
 * é feita no pedido que os origina.
 */
async function cancelarNoGoogle(page: Page): Promise<void> {
  await page.route(`${URL_DA_API}/entrar/google?**`, ida);
  await page.route(`${URL_DA_API}/entrar/google`, ida);
  await page.getByRole('link', { name: 'Entrar com o Google', exact: true }).click();
  await page.waitForURL(/[?&]aviso=/);

  async function ida(rota: Route) {
    const resposta = await rota.fetch({ maxRedirects: 0 });
    const estado = new URL(resposta.headers().location!).searchParams.get('state')!;
    const retorno = `${URL_DA_API}/entrar/google/retorno?${new URLSearchParams({ state: estado, error: 'access_denied' })}`;
    await rota.fulfill({ response: resposta, headers: { ...resposta.headers(), location: retorno } });
  }
}

export const SENHA = 'uma frase longa de teste';

/** Recebe o motivo literal, para a busca textual achar cada CA pendente. */
export const pendente = (...motivos: string[]) => ({
  annotation: motivos.map((description) => ({ type: 'skip', description })),
});
