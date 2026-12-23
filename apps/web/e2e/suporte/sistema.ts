// Preparação do sistema para o navegador: hoje só o contrato.
// TODO(walking skeleton): implementar `obterSistema` com banco descartável e um proxy entre o
// web e a API. O proxy é necessário porque as páginas são montadas no servidor, fora do
// alcance de `page.route`.
// Os dados são próprios dos testes: o seed (cerca de 24) não basta para o "Ver mais" com filtro.

export interface AnuncioDeTeste {
  tipo?: 'perdido' | 'encontrado' | 'doacao';
  estado?: 'em_analise' | 'ativo' | 'encerrado' | 'expirado' | 'suspenso';
  titulo?: string;
  especie?: 'cachorro' | 'gato' | 'outro';
  nome?: string;
  sexo?: 'macho' | 'femea';
  cor?: string;
  bairro?: string;
  cidade?: string;
  dataDoOcorrido?: string;
  publicadoEm?: string;
  /** Quantidade de fotos (1 a 5); o padrão é 1. */
  fotos?: number;
  contato?: { nome: string; whatsapp: string };
}

export type ModoDaApi =
  | 'normal'
  | 'fora'
  /** Não responde por 10 s. */
  | 'sem-resposta'
  /** Responde depois de 1,5 s: tempo para ver o indicador de carregamento. */
  | 'lenta'
  /** Só os pedidos com cursor falham. */
  | 'falha-na-parte-seguinte';

export interface Sistema {
  limpar(): Promise<void>;
  inserirAnuncio(dados?: AnuncioDeTeste): Promise<string>;
  simularApi(modo: ModoDaApi): Promise<void>;
  /** Tudo o que o servidor web escreveu em stdout e stderr desde a última limpeza. */
  lerLogsDoWeb(): Promise<string[]>;
  limparLogsDoWeb(): Promise<void>;
}

export async function obterSistema(): Promise<Sistema> {
  throw new Error('TODO(walking skeleton): preparação E2E ainda não implementada');
}

/** Banco vazio e API normal. */
export async function sistemaLimpo(): Promise<Sistema> {
  const sistema = await obterSistema();
  await sistema.simularApi('normal');
  await sistema.limpar();
  return sistema;
}

/** Instância do web com a variável de demonstração desligada. */
export const URL_SEM_DEMONSTRACAO =
  process.env.E2E_BASE_URL_SEM_DEMONSTRACAO ?? 'http://localhost:3002';

/** Dia (AAAA-MM-DD) em America/Sao_Paulo, `dias` atrás de hoje. */
export function diaHa(dias: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(
    Date.now() - dias * 86_400_000,
  );
}

/** "21 de dezembro", a partir de AAAA-MM-DD, sem deslocar o dia; com o ano quando não é o corrente em São Paulo. */
export function dataPorExtenso(dia: string): string {
  const anoCorrente = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()).slice(0, 4);
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: dia.slice(0, 4) === anoCorrente ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(
    new Date(`${dia}T00:00:00Z`),
  );
}

/** Campo com o código da requisição nas linhas de log do web (suposição). */
export const CAMPO_DO_CODIGO_NO_LOG = 'codigoDaRequisicao';

export const CONTATO_SENTINELA = { nome: 'Zuleica Sentinela', whatsapp: '+5571987650123' };

export const TRECHOS_PROIBIDOS = [
  'Zuleica',
  'Sentinela',
  '987650123',
  '98765-0123',
  '-12.97',
  '-38.51',
] as const;

/** Recebe o motivo literal, para a busca textual achar cada CA pendente. */
export const pendente = (...motivos: string[]) => ({
  annotation: motivos.map((description) => ({ type: 'skip', description })),
});
