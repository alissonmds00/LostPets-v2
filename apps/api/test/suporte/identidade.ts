// Harness da autenticação: o ambiente de `ambiente.ts` mais aparelhos com cookies, o Google simulado,
// o relógio controlado e a leitura do que ficou gravado.
// Os caminhos das operações e os nomes de tabela e coluna ficam só aqui e em `google-simulado.ts`.
import { randomUUID } from 'node:crypto';
import { COOKIES_DE_SESSAO, type PropriaConta } from '@lost-pets/contracts';
import type pg from 'pg';
import { expect, vi } from 'vitest';
import { CONTA_DOS_EXEMPLOS } from '../../src/seed/conta-dos-exemplos.js';
import { criarAmbiente, lerResposta, type Ambiente, type Resposta } from './ambiente.js';
import { simularGoogle, type GoogleSimulado } from './google-simulado.js';

export const PAPEL = { usuario: 'usuario', administrador: 'administrador' } as const;

// SUPOSTOS: a spec não fixa estes valores. O ticket que os definir ajusta aqui.

export const ACAO = {
  login: 'login',
  falhaDeLogin: 'falha_de_login',
  aceite: 'aceite',
  recusa: 'recusa',
  senhaDefinida: 'senha_definida',
  senhaTrocada: 'senha_trocada',
  nomeAlterado: 'nome_alterado',
  saidaDeTodos: 'saida_de_todos_os_aparelhos',
} as const;

export const RESULTADO = { sucesso: 'sucesso', falha: 'falha' } as const;

// Fim dos supostos.

export type { PropriaConta };

export const SENHA = 'uma frase longa de teste';
export const OUTRA_SENHA = 'outra frase longa de teste';
export const SENHA_ERRADA = 'esta frase nunca foi a senha';

export const MINUTO = 60_000;
export const HORA = 60 * MINUTO;
export const DIA = 24 * HORA;

export interface PerfilDoGoogle {
  identificador: string;
  email: string;
  emailVerificado: boolean;
  nome: string;
}

/** `lento` nunca responde: quem desiste é a API. */
export type FalhaDoGoogle = 'cancelado' | 'fora' | 'lento' | 'resposta-invalida';

export interface VoltaDoGoogle {
  status: number;
  /** Para onde o redirecionamento leva: o harness traduz o caminho. */
  tela: 'entrar' | 'termos' | 'origem';
  destino: URL;
  /** O motivo levado a Entrar, quando o login não acontece. */
  motivo?: string;
}

export interface LoginIniciado {
  /**
   * Volta do Google, neste aparelho ou em outro (retorno sem início). Chamar de novo reenvia os mesmos
   * dados, como em um retorno repetido.
   */
  voltar(resultado: PerfilDoGoogle | FalhaDoGoogle, em?: Aparelho): Promise<VoltaDoGoogle>;
}

export interface OpcoesDoAparelho {
  /** Cabeçalho `Origin`; o padrão é o endereço do site. */
  origem?: string;
  cabecalhos?: Record<string, string>;
}

/** Um navegador: guarda os cookies e faz as operações do contrato da spec. */
export interface Aparelho {
  iniciarLoginComGoogle(paginaDeOrigem?: string): Promise<LoginIniciado>;
  /** Inicia e volta. */
  entrarComGoogle(
    resultado: PerfilDoGoogle | FalhaDoGoogle,
    paginaDeOrigem?: string,
  ): Promise<VoltaDoGoogle>;
  /** `undefined` omite o campo. */
  entrarComSenha(email?: string, senha?: string): Promise<Resposta>;
  verAPropriaConta(): Promise<Resposta>;
  /** `extras` vai junto no corpo, como faria um pedido forjado (CA-29, CA-36). */
  editarONome(nome: string, extras?: Record<string, unknown>): Promise<Resposta>;
  definirOuTrocarASenha(
    senhaNova: string,
    senhaAtual?: string,
    extras?: Record<string, unknown>,
  ): Promise<Resposta>;
  aceitarOsTermos(versao?: string, extras?: Record<string, unknown>): Promise<Resposta>;
  recusarOsTermos(): Promise<Resposta>;
  sair(): Promise<Resposta>;
  sairDeTodosOsAparelhos(): Promise<Resposta>;
  /** Um envio com fotos, em `multipart/form-data`. */
  enviarFormulario(metodo: 'POST' | 'PUT', caminho: string, formulario: FormData): Promise<Resposta>;
  /** Um envio em JSON, para as operações que não têm método próprio aqui. */
  enviarJson(metodo: 'POST', caminho: string, corpo: Record<string, unknown>): Promise<Resposta>;
  /** Leitura pública, com os cookies do aparelho. */
  get(caminho: string): Promise<Resposta>;
  /** Outro aparelho com os mesmos cookies: repete um cookie antigo ou muda a origem do pedido. */
  copiar(opcoes?: OpcoesDoAparelho): Aparelho;
  /** Muda o valor do cookie de sessão. */
  adulterarSessao(): void;
  /** Os cabeçalhos `Set-Cookie` recebidos, inteiros. */
  cookiesRecebidos(): string[];
  /** Todo valor que identificou uma sessão deste aparelho: cookie e identificador gravado. */
  identificadoresDeSessao(): string[];
}

export interface ContaGravada {
  id: string;
  nome: string;
  email: string;
  papel: string;
}

export interface SessaoGravada {
  contaId: string;
  meio: 'google' | 'senha';
  entrouEm: Date;
  validaAte: Date;
}

export interface AceiteGravado {
  contaId: string;
  versao: string;
  aceitoEm: Date;
}

export interface RegistroDeAuditoria {
  id: string;
  contaId: string | null;
  acao: string;
  momento: Date;
  resultado: string;
  codigoDaRequisicao: string;
  /** Todas as colunas da linha, para procurar dado que não deveria estar ali. */
  linha: Record<string, unknown>;
}

export interface Cenario extends Ambiente {
  /** Endereço público do site: o destino dos redirecionamentos. */
  urlDoSite: string;
  aparelho(opcoes?: OpcoesDoAparelho): Aparelho;
  google: {
    codigosEmitidos(): string[];
    /** Chaves de acesso, de renovação e de identidade entregues à API. */
    chavesEmitidas(): string[];
  };
  versaoAtualDosTermos(): Promise<string>;
  publicarNovaVersaoDosTermos(): Promise<string>;
  /** Adianta o relógio visto pela API (e por ela repassado ao banco). Zerado em `limparBanco`. */
  adiantarRelogio(ms: number): void;
  lerContas(): Promise<ContaGravada[]>;
  lerSessoes(contaId?: string): Promise<SessaoGravada[]>;
  lerAceites(contaId: string): Promise<AceiteGravado[]>;
  lerCredenciais(contaId: string): Promise<('google' | 'senha')[]>;
  /** `null` sem senha. Só para saber se mudou. */
  lerHashDaSenha(contaId: string): Promise<string | null>;
  /** Todas as linhas das tabelas de identidade, como texto. */
  despejarIdentidade(): Promise<string>;
  concederPapelDeAdministrador(contaId: string): Promise<void>;
  lerRegistros(): Promise<RegistroDeAuditoria[]>;
  /** SQL direto, para escolher o momento (CA-32). Devolve o id. */
  gravarRegistroDeAuditoria(momento: Date): Promise<string>;
  /** Rejeitam com o erro do PostgreSQL. */
  alterarRegistro(id: string): Promise<void>;
  apagarRegistro(id: string): Promise<void>;
  /** Faz toda gravação de auditoria falhar, sem derrubar o banco. Devolve a função que libera. */
  impedirAuditoria(): Promise<() => Promise<void>>;
  /** Para o próximo login depois de a pessoa ser conferida e antes de a sessão existir, até `liberar`. */
  segurarLoginAntesDaSessao(): Promise<{ aguardarParar(): Promise<void>; liberar(): Promise<void> }>;
  /** Faz cada conta nova demorar a ser gravada, para dois primeiros logins se cruzarem. Devolve a que desfaz. */
  atrasarContasNovas(): Promise<() => Promise<void>>;
}

export interface OpcoesDoCenario {
  /** Endereços públicos do site e da API em `https`. */
  comHttps?: boolean;
  /** Vai para a variável de ambiente do limite de erros de senha. */
  limiteDeErrosDeSenha?: number;
  /** Em bytes, para a variável de ambiente do tamanho máximo da foto. */
  tamanhoDaFoto?: number;
  /** Vão para as variáveis de ambiente do limite de anúncios (CA-40). */
  limiteDeAnuncios?: number;
  periodoEmDias?: number;
  /** Vai para a variável de ambiente do limite de consultas de CEP (CA-58). */
  limiteDeConsultas?: number;
  /** Outras variáveis de ambiente da API. */
  variaveis?: Record<string, string>;
}

const cenarios = new Map<string, Promise<Cenario>>();
/** Um só para todos os cenários: ele troca o `fetch` do processo. */
let googleSimulado: GoogleSimulado | undefined;

/** Um só cenário por arquivo de teste e combinação de opções. */
export function obterCenario(opcoes: OpcoesDoCenario = {}): Promise<Cenario> {
  const chave = [
    opcoes.comHttps,
    opcoes.limiteDeErrosDeSenha,
    opcoes.tamanhoDaFoto,
    opcoes.limiteDeAnuncios,
    opcoes.periodoEmDias,
    opcoes.limiteDeConsultas,
    JSON.stringify(opcoes.variaveis),
  ].join();
  const cenario = cenarios.get(chave) ?? criarCenario(opcoes);
  cenarios.set(chave, cenario);
  return cenario;
}

async function criarCenario(opcoes: OpcoesDoCenario): Promise<Cenario> {
  const { ambiente, urlDaApi, urlDoSite, banco, versaoDosTermos } = await criarAmbiente(opcoes);
  const google = (googleSimulado ??= simularGoogle());
  return {
    ...ambiente,
    ...leiturasDaIdentidade(banco),
    ...operacoesDaAuditoria(banco),
    ...operacoesDeCorrida(banco),
    urlDoSite,
    aparelho: (opcoes) => criarAparelho(urlDaApi, google, { origem: urlDoSite, ...opcoes }),
    google: { codigosEmitidos: google.codigosEmitidos, chavesEmitidas: google.chavesEmitidas },
    versaoAtualDosTermos: async () => versaoDosTermos.atual,
    async publicarNovaVersaoDosTermos() {
      const diaSeguinte = new Date(Date.parse(versaoDosTermos.atual) + DIA);
      return (versaoDosTermos.atual = diaSeguinte.toISOString().slice(0, 10));
    },
    // Só a data: os temporizadores continuam reais.
    adiantarRelogio: (ms) => void vi.setSystemTime(Date.now() + ms),
    async limparBanco() {
      vi.useRealTimers();
      await ambiente.limparBanco();
    },
    async concederPapelDeAdministrador(contaId) {
      await banco.query('UPDATE conta SET papel = $2 WHERE id = $1', [contaId, PAPEL.administrador]);
    },
  };
}

type LeiturasDaIdentidade = Pick<
  Cenario,
  'lerContas' | 'lerSessoes' | 'lerAceites' | 'lerCredenciais' | 'lerHashDaSenha' | 'despejarIdentidade'
>;

function leiturasDaIdentidade(banco: pg.Pool): LeiturasDaIdentidade {
  return {
    // Sem a conta fictícia dos exemplos, que existe antes de qualquer fluxo: os testes contam as que eles criam.
    async lerContas() {
      const { rows } = await banco.query<ContaGravada>(
        'SELECT id, nome, email, papel FROM conta WHERE id <> $1 ORDER BY id',
        [CONTA_DOS_EXEMPLOS.id],
      );
      return rows;
    },

    async lerSessoes(contaId) {
      const { rows } = await banco.query<SessaoGravada>(
        `SELECT conta_id AS "contaId", meio, entrou_em AS "entrouEm", valida_ate AS "validaAte"
           FROM sessao WHERE $1::uuid IS NULL OR conta_id = $1 ORDER BY id`,
        [contaId ?? null],
      );
      return rows;
    },

    async lerAceites(contaId) {
      const { rows } = await banco.query<AceiteGravado>(
        `SELECT conta_id AS "contaId", versao::text, aceito_em AS "aceitoEm"
           FROM aceite WHERE conta_id = $1 ORDER BY id`,
        [contaId],
      );
      return rows;
    },

    async lerCredenciais(contaId) {
      const { rows } = await banco.query<{ meio: 'google' | 'senha' }>(
        `SELECT CASE provedor WHEN 'credential' THEN 'senha' ELSE provedor END AS meio
           FROM credencial WHERE conta_id = $1 ORDER BY id`,
        [contaId],
      );
      return rows.map(({ meio }) => meio);
    },

    async lerHashDaSenha(contaId) {
      const { rows } = await banco.query<{ hash: string }>(
        `SELECT hash_da_senha AS hash FROM credencial WHERE conta_id = $1 AND provedor = 'credential'`,
        [contaId],
      );
      return rows[0]?.hash ?? null;
    },

    async despejarIdentidade() {
      const { rows } = await banco.query<{ linha: string }>(
        `SELECT to_jsonb(conta)::text AS linha FROM conta
         UNION ALL SELECT to_jsonb(credencial)::text FROM credencial
         UNION ALL SELECT to_jsonb(sessao)::text FROM sessao
         UNION ALL SELECT to_jsonb(aceite)::text FROM aceite
         UNION ALL SELECT to_jsonb(tentativa_de_senha)::text FROM tentativa_de_senha`,
      );
      return rows.map(({ linha }) => linha).join('\n');
    },
  };
}

type OperacoesDaAuditoria = Pick<
  Cenario,
  'lerRegistros' | 'gravarRegistroDeAuditoria' | 'alterarRegistro' | 'apagarRegistro' | 'impedirAuditoria'
>;

function operacoesDaAuditoria(banco: pg.Pool): OperacoesDaAuditoria {
  return {
    async lerRegistros() {
      const { rows } = await banco.query<RegistroDeAuditoria>(
        `SELECT id, conta_id AS "contaId", acao, momento, resultado,
                codigo_da_requisicao AS "codigoDaRequisicao", to_jsonb(registro_de_auditoria) AS linha
           FROM registro_de_auditoria ORDER BY id`,
      );
      return rows;
    },

    async gravarRegistroDeAuditoria(momento) {
      const { rows } = await banco.query<{ id: string }>(
        `INSERT INTO registro_de_auditoria (conta_id, acao, momento, resultado, codigo_da_requisicao)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [randomUUID(), ACAO.login, momento, RESULTADO.sucesso, randomUUID()],
      );
      return rows[0]!.id;
    },

    async alterarRegistro(id) {
      await banco.query('UPDATE registro_de_auditoria SET resultado = $2 WHERE id = $1', [id, RESULTADO.falha]);
    },

    async apagarRegistro(id) {
      await banco.query('DELETE FROM registro_de_auditoria WHERE id = $1', [id]);
    },

    async impedirAuditoria() {
      await banco.query(`
        CREATE OR REPLACE FUNCTION impedir_auditoria_no_teste() RETURNS trigger LANGUAGE plpgsql
          AS $$ BEGIN RAISE EXCEPTION 'auditoria impedida pelo teste'; END $$;
        CREATE OR REPLACE TRIGGER impedir_auditoria_no_teste BEFORE INSERT ON registro_de_auditoria
          FOR EACH ROW EXECUTE FUNCTION impedir_auditoria_no_teste();
      `);
      return async () => {
        await banco.query('DROP FUNCTION impedir_auditoria_no_teste CASCADE');
      };
    },
  };
}

type OperacoesDeCorrida = Pick<Cenario, 'segurarLoginAntesDaSessao' | 'atrasarContasNovas'>;

function operacoesDeCorrida(banco: pg.Pool): OperacoesDeCorrida {
  return {
    async segurarLoginAntesDaSessao() {
      // O registro do login vem antes da sessão: parado nele, o login fica no meio do caminho.
      const trava = await banco.connect();
      await trava.query('SELECT pg_advisory_lock(1)');
      await banco.query(`
        CREATE OR REPLACE FUNCTION segurar_login_no_teste() RETURNS trigger LANGUAGE plpgsql
          AS $$ BEGIN PERFORM pg_advisory_xact_lock(1); RETURN NEW; END $$;
        CREATE OR REPLACE TRIGGER segurar_login_no_teste BEFORE INSERT ON registro_de_auditoria
          FOR EACH ROW WHEN (NEW.acao = 'login') EXECUTE FUNCTION segurar_login_no_teste();
      `);
      return {
        aguardarParar: () =>
          vi.waitFor(async () => {
            const { rows } = await banco.query(
              `SELECT 1 FROM pg_locks
                WHERE locktype = 'advisory' AND NOT granted
                  AND database = (SELECT oid FROM pg_database WHERE datname = current_database())`,
            );
            expect(rows).toHaveLength(1);
          }),
        async liberar() {
          await trava.query('SELECT pg_advisory_unlock(1)');
          trava.release();
          await banco.query('DROP FUNCTION segurar_login_no_teste CASCADE');
        },
      };
    },

    async atrasarContasNovas() {
      await banco.query(`
        CREATE OR REPLACE FUNCTION atrasar_conta_no_teste() RETURNS trigger LANGUAGE plpgsql
          AS $$ BEGIN PERFORM pg_sleep(0.5); RETURN NEW; END $$;
        CREATE OR REPLACE TRIGGER atrasar_conta_no_teste BEFORE INSERT ON conta
          FOR EACH ROW EXECUTE FUNCTION atrasar_conta_no_teste();
      `);
      return async () => {
        await banco.query('DROP FUNCTION atrasar_conta_no_teste CASCADE');
      };
    },
  };
}

function criarAparelho(
  urlDaApi: string,
  google: GoogleSimulado,
  { origem, cabecalhos = {} }: OpcoesDoAparelho & { origem: string },
  cookies = new Map<string, string>(),
): Aparelho {
  const recebidos: string[] = [];
  const sessoes = new Set<string>();

  function guardar(cookie: string) {
    recebidos.push(cookie);
    const [, nome, valor] = /^([^=]+)=([^;]*)/.exec(cookie)!;
    if (/;\s*Max-Age=0/i.test(cookie)) {
      cookies.delete(nome!);
      return;
    }
    cookies.set(nome!, valor!);
    if (COOKIES_DE_SESSAO.includes(nome!)) {
      // O cookie traz a chave gravada, um ponto e a assinatura.
      const aberto = decodeURIComponent(valor!);
      sessoes.add(valor!).add(aberto).add(aberto.split('.')[0]!);
    }
  }

  async function pedir(metodo: string, caminho: string, corpo?: Record<string, unknown> | FormData) {
    const emJson = corpo !== undefined && !(corpo instanceof FormData);
    const resposta = await fetch(`${urlDaApi}${caminho}`, {
      method: metodo,
      redirect: 'manual',
      headers: {
        origin: origem,
        ...(cookies.size > 0 && { cookie: [...cookies].map(([nome, valor]) => `${nome}=${valor}`).join('; ') }),
        // O do formulário traz o separador das partes, e quem o escreve é o `fetch`.
        ...(emJson && { 'content-type': 'application/json' }),
        ...cabecalhos,
      },
      body: emJson ? JSON.stringify(corpo) : corpo,
    });
    resposta.headers.getSetCookie().forEach(guardar);
    return lerResposta(resposta);
  }

  async function voltarDoGoogle(consulta: URLSearchParams): Promise<VoltaDoGoogle> {
    const { status, cabecalhos: recebidos } = await pedir('GET', `/entrar/google/retorno?${consulta}`);
    const destino = new URL(recebidos.location!);
    const tela = destino.pathname === '/entrar' ? 'entrar' : destino.pathname === '/termos' ? 'termos' : 'origem';
    return { status, tela, destino, motivo: destino.searchParams.get('aviso') ?? undefined };
  }

  const aparelho: Aparelho = {
    async iniciarLoginComGoogle(paginaDeOrigem) {
      const consulta = new URLSearchParams(paginaDeOrigem === undefined ? {} : { origem: paginaDeOrigem });
      const { status, cabecalhos: recebidos } = await pedir('GET', `/entrar/google?${consulta}`);
      expect(status).toBe(302);
      const doGoogle = new URL(recebidos.location!);
      expect(doGoogle.origin).toBe('https://accounts.google.com');
      const code = google.emitirCodigo();
      return {
        async voltar(resultado, em = aparelho) {
          const state = doGoogle.searchParams.get('state')!;
          const voltarCom = (consulta: Record<string, string>) =>
            navegadores.get(em)!(new URLSearchParams({ state, ...consulta }));
          // Cancelando, o Google não manda código.
          if (resultado === 'cancelado') return voltarCom({ error: 'access_denied' });
          if (typeof resultado === 'string') google.falhar(code, resultado);
          else google.confirmar(code, resultado);
          return voltarCom({ code });
        },
      };
    },

    async entrarComGoogle(resultado, paginaDeOrigem) {
      return (await aparelho.iniciarLoginComGoogle(paginaDeOrigem)).voltar(resultado);
    },

    entrarComSenha: (email, senha) => pedir('POST', '/entrar/senha', { email, senha }),
    verAPropriaConta: () => pedir('GET', '/conta'),
    editarONome: (nome, extras) => pedir('PATCH', '/conta', { ...extras, nome }),
    definirOuTrocarASenha: (senhaNova, senhaAtual, extras) =>
      pedir('PUT', '/conta/senha', { ...extras, senhaNova, senhaAtual }),
    aceitarOsTermos: (versao, extras) => pedir('POST', '/conta/termos/aceite', { ...extras, versao }),
    recusarOsTermos: () => pedir('POST', '/conta/termos/recusa'),
    sair: () => pedir('POST', '/sair'),
    sairDeTodosOsAparelhos: () => pedir('POST', '/sair/todos'),
    enviarFormulario: pedir,
    enviarJson: pedir,
    get: (caminho) => pedir('GET', caminho),

    copiar: (opcoes) => criarAparelho(urlDaApi, google, { origem, cabecalhos, ...opcoes }, new Map(cookies)),

    adulterarSessao() {
      const nome = COOKIES_DE_SESSAO.find((possivel) => cookies.has(possivel));
      if (!nome) throw new Error('Este aparelho não tem sessão para adulterar');
      const valor = cookies.get(nome)!;
      cookies.set(nome, (valor.startsWith('A') ? 'B' : 'A') + valor.slice(1));
    },

    cookiesRecebidos: () => [...recebidos],
    identificadoresDeSessao: () => [...sessoes],
  };
  navegadores.set(aparelho, voltarDoGoogle);
  return aparelho;
}

/** O Google leva o navegador de volta: um pedido do aparelho, fora das operações do contrato. */
const navegadores = new WeakMap<Aparelho, (consulta: URLSearchParams) => Promise<VoltaDoGoogle>>();

export async function cenarioLimpo(opcoes?: OpcoesDoCenario): Promise<Cenario> {
  const cenario = await obterCenario(opcoes);
  await cenario.limparBanco();
  cenario.limparLogs();
  return cenario;
}

export function esperarSucesso(resposta: Resposta): void {
  expect(resposta.status).toBeGreaterThanOrEqual(200);
  expect(resposta.status).toBeLessThan(300);
}

export async function propriaConta(aparelho: Aparelho): Promise<PropriaConta> {
  const resposta = await aparelho.verAPropriaConta();
  expect(resposta.status).toBe(200);
  return resposta.json<PropriaConta>();
}

export function perfilDoGoogle(parcial: Partial<PerfilDoGoogle> = {}): PerfilDoGoogle {
  const marca = randomUUID().slice(0, 8);
  return {
    identificador: `google-${marca}`,
    email: `pessoa-${marca}@exemplo.test`,
    emailVerificado: true,
    nome: 'Maria da Silva',
    ...parcial,
  };
}

export async function contaPorEmail(cenario: Cenario, email: string): Promise<ContaGravada> {
  const contas = (await cenario.lerContas()).filter((conta) => conta.email === email);
  expect(contas).toHaveLength(1);
  return contas[0]!;
}

export interface Usuario {
  aparelho: Aparelho;
  perfil: PerfilDoGoogle;
  conta: ContaGravada;
}

/** Entrou com o Google e ainda não respondeu aos termos. */
export async function usuarioSemAceite(
  cenario: Cenario,
  parcial: Partial<PerfilDoGoogle> = {},
): Promise<Usuario> {
  const perfil = perfilDoGoogle(parcial);
  const aparelho = cenario.aparelho();
  await aparelho.entrarComGoogle(perfil);
  return { aparelho, perfil, conta: await contaPorEmail(cenario, perfil.email) };
}

export async function usuarioComAceite(
  cenario: Cenario,
  parcial: Partial<PerfilDoGoogle> = {},
): Promise<Usuario> {
  const usuario = await usuarioSemAceite(cenario, parcial);
  esperarSucesso(await usuario.aparelho.aceitarOsTermos(await cenario.versaoAtualDosTermos()));
  return usuario;
}

export async function usuarioComSenha(cenario: Cenario, senha = SENHA): Promise<Usuario> {
  const usuario = await usuarioComAceite(cenario);
  esperarSucesso(await usuario.aparelho.definirOuTrocarASenha(senha));
  return usuario;
}

/** Outro aparelho da mesma pessoa, com o Google. */
export async function outroAparelho(cenario: Cenario, perfil: PerfilDoGoogle): Promise<Aparelho> {
  const aparelho = cenario.aparelho();
  await aparelho.entrarComGoogle(perfil);
  return aparelho;
}

export async function errarASenha(cenario: Cenario, email: string, vezes: number): Promise<void> {
  for (let i = 0; i < vezes; i++) {
    expect((await cenario.aparelho().entrarComSenha(email, SENHA_ERRADA)).status).toBe(401);
  }
}
