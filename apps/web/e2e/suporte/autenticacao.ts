// Contas e sessões nos testes de navegador: gravadas no banco de teste, sem passar pelo Google.
// TODO(walking skeleton): implementar `sistemaComContas`. Nenhum teste chega a chamá-la enquanto
// estiver pendente.
import type { BrowserContext, Page } from '@playwright/test';
import type { Sistema } from './sistema.js';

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

/** Banco vazio, inclusive contas e sessões, e API normal. */
export async function sistemaComContas(): Promise<SistemaComContas> {
  throw new Error('TODO(walking skeleton): harness de contas do E2E ainda não implementado');
}

export const SENHA = 'uma frase longa de teste';

/** Recebe o motivo literal, para a busca textual achar cada CA pendente. */
export const pendente = (...motivos: string[]) => ({
  annotation: motivos.map((description) => ({ type: 'skip', description })),
});
