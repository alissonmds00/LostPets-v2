// Contas e sessões nos testes de navegador: gravadas no banco de teste, sem passar pelo Google.
import { createHmac, randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { COOKIE_DE_SESSAO, DURACAO_DA_SESSAO_EM_SEGUNDOS, VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';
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

/** O `SEGREDO_DA_SESSAO` do `compose.e2e.yaml`, com que a API confere a assinatura do cookie. */
const SEGREDO_DA_SESSAO = 'valor-ficticio-so-para-os-testes-e2e';

let banco: pg.Pool | undefined;

/** Banco vazio, inclusive contas e sessões, e API normal. */
export async function sistemaComContas(): Promise<SistemaComContas> {
  const base = await sistemaLimpo();
  banco ??= new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true });
  const conexoes = banco;
  const sistema: SistemaComContas = {
    ...base,
    async limpar() {
      await base.limpar();
      // O banco recusa esvaziar a auditoria: o gatilho é desligado na mesma transação (a do comando inteiro).
      await conexoes.query(`
        ALTER TABLE registro_de_auditoria DISABLE TRIGGER USER;
        TRUNCATE conta, credencial, sessao, aceite, tentativa_de_senha, registro_de_auditoria;
        ALTER TABLE registro_de_auditoria ENABLE TRIGGER USER;
      `);
    },
    gravarConta: (dados) => gravarConta(conexoes, dados),
    entrarPeloBanco: (contexto, contaId) => entrarPeloBanco(conexoes, contexto, contaId),
    cancelarNoGoogle,
  };
  await sistema.limpar();
  return sistema;
}

async function gravarConta(conexoes: pg.Pool, dados: ContaDeTeste = {}): Promise<ContaGravada> {
  const marca = randomUUID().slice(0, 8);
  const email = `pessoa-${marca}@exemplo.test`;
  const nome = dados.nome ?? 'Maria da Silva';
  const { rows } = await conexoes.query<{ id: string }>(
    `INSERT INTO conta (nome, email, email_verificado, criada_em, atualizada_em)
     VALUES ($1, $2, true, now(), now()) RETURNING id`,
    [nome, email],
  );
  const { id } = rows[0]!;
  await conexoes.query(
    `INSERT INTO credencial (conta_id, provedor, identificador, criada_em, atualizada_em)
     VALUES ($1, 'google', $2, now(), now())`,
    [id, `google-${marca}`],
  );
  if (dados.senha) {
    await conexoes.query(
      `INSERT INTO credencial (conta_id, provedor, identificador, hash_da_senha, criada_em, atualizada_em)
       VALUES ($1, 'credential', $2, $3, now(), now())`,
      [id, id, hashDaSenha(dados.senha)],
    );
  }
  if (dados.aceitouTermos) {
    await conexoes.query('INSERT INTO aceite (conta_id, versao, aceito_em) VALUES ($1, $2, now())', [
      id,
      VERSAO_ATUAL_DOS_TERMOS,
    ]);
  }
  return { id, email, nome };
}

/** Como o Better Auth grava: o sal em hexadecimal, dois-pontos e a chave do scrypt. */
function hashDaSenha(senha: string): string {
  const [N, r, p] = [16_384, 16, 1];
  const sal = randomBytes(16).toString('hex');
  const chave = scryptSync(senha.normalize('NFKC'), sal, 64, { N, r, p, maxmem: 256 * N * r });
  return `${sal}:${chave.toString('hex')}`;
}

/** O cookie leva a chave da sessão e a assinatura dela, como o Better Auth grava. */
async function entrarPeloBanco(conexoes: pg.Pool, contexto: BrowserContext, contaId: string): Promise<void> {
  const chave = randomUUID();
  await conexoes.query(
    `INSERT INTO sessao (conta_id, chave, meio, entrou_em, valida_ate, atualizada_em)
     VALUES ($1, $2, 'google', now(), now() + make_interval(secs => $3), now())`,
    [contaId, chave, DURACAO_DA_SESSAO_EM_SEGUNDOS],
  );
  const assinatura = createHmac('sha256', SEGREDO_DA_SESSAO).update(chave).digest('base64');
  await contexto.addCookies([
    {
      name: COOKIE_DE_SESSAO,
      value: encodeURIComponent(`${chave}.${assinatura}`),
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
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
