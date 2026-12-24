/** O que "Ver a própria conta" devolve na spec. */
export interface Conta {
  nome: string;
  email: string;
  temSenha: boolean;
  faltaAceite: boolean;
}

export interface VersaoDosTermos {
  /** Data que identifica a versão, `AAAA-MM-DD`. */
  data: string;
  /** Só em versão que substitui outra. */
  mudancas?: string[];
  resumo: { titulo: string; texto: string }[];
  completo: { titulo: string; paragrafos: string[] }[];
}

export type Consulta = Record<string, string | string[] | undefined>;
