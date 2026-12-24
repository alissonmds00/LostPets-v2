// Harness da autenticação: o ambiente de `ambiente.ts` mais aparelhos com cookies, o Google simulado,
// o relógio controlado e a leitura do que ficou gravado.
// TODO(walking skeleton): implementar `obterCenario`. Nenhum teste chega a chamá-la enquanto estiver
// pendente. Os caminhos das operações e os nomes de tabela e coluna ficam só dentro dela.
import { randomUUID } from 'node:crypto';
import { expect } from 'vitest';
import type { Ambiente, Resposta } from './ambiente.js';

// SUPOSTOS: a spec não fixa estes nomes nem valores. O ticket que os definir ajusta aqui.

export const PAPEL = { usuario: 'usuario', administrador: 'administrador' } as const;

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

/** Corpo de "Ver a própria conta": a spec fixa o conteúdo, não os nomes dos campos. */
export interface PropriaConta {
  nome: string;
  email: string;
  temSenha: boolean;
  faltaAceite: boolean;
  /** A sessão foi aberta com o Google há até 10 minutos. */
  loginRecenteComGoogle: boolean;
}

// Fim dos supostos.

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
}

export interface OpcoesDoCenario {
  /** Endereços públicos do site e da API em `https`. */
  comHttps?: boolean;
  /** Vai para a variável de ambiente do limite de erros de senha. */
  limiteDeErrosDeSenha?: number;
}

export async function obterCenario(_opcoes?: OpcoesDoCenario): Promise<Cenario> {
  throw new Error('TODO(walking skeleton): harness da autenticação ainda não implementado');
}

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
