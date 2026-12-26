import type { Especie, Localizacao, MotivoDaFoto, Porte, Sexo, Tipo } from '@lost-pets/contracts';

export const PASSOS = ['tipo', 'fotos', 'pet', 'local', 'textos', 'conferir'] as const;
export type Passo = (typeof PASSOS)[number];

export interface FotoDoAnuncio {
  id: string;
  /** Para mostrar na tela: a do arquivo preparado ou, na edição, a já publicada. */
  url: string;
  /** O que será enviado. Ausente na foto já publicada. */
  arquivo?: Blob;
}

/** O ponto já arredondado no navegador ou, na edição, o que o anúncio já tem e a tela não recebe. */
export type LocalizacaoDoAnuncio = ({ origem: 'aparelho' } & Localizacao) | { origem: 'anuncio' };

export interface Rascunho {
  tipo?: Tipo;
  /** Na ordem do anúncio: a primeira é a principal. */
  fotos: FotoDoAnuncio[];
  especie?: Especie;
  nome: string;
  sexo?: Sexo;
  porte?: Porte;
  cor: string;
  localizacao?: LocalizacaoDoAnuncio;
  uf: string;
  cidade: string;
  bairro: string;
  pontoDeReferencia: string;
  /** `AAAA-MM-DD`. Ignorada em Doação. */
  dataDoOcorrido: string;
  /** Ausente enquanto a pessoa não mexe na sugestão. */
  titulo?: string;
  descricao: string;
  nomeDoContato: string;
  whatsapp: string;
}

export type Campo =
  | 'tipo'
  | 'fotos'
  | 'especie'
  | 'nome'
  | 'cor'
  | 'localizacao'
  | 'uf'
  | 'cidade'
  | 'bairro'
  | 'pontoDeReferencia'
  | 'dataDoOcorrido'
  | 'titulo'
  | 'descricao'
  | 'nomeDoContato'
  | 'whatsapp';

export type Erros = Partial<Record<Campo, string>>;

export type MotivoDaRecusa = MotivoDaFoto | 'excedente';

export interface FotoRecusada {
  /** Nome do arquivo no aparelho da pessoa. */
  arquivo: string;
  motivo: MotivoDaRecusa;
}

export type SituacaoDaLocalizacao =
  | { em: 'sem-resposta' }
  | { em: 'perto' }
  | { em: 'longe' }
  | { em: 'buscando' }
  | { em: 'negada' }
  | { em: 'indisponivel' }
  | { em: 'imprecisa'; margemEmMetros: number }
  | { em: 'fora-do-brasil' }
  /** Há um ponto no rascunho. */
  | { em: 'obtida' };

export type Envio =
  | { em: 'parado' }
  | { em: 'enviando'; porcentagem: number }
  | { em: 'falha' }
  /** O resultado é desconhecido: o anúncio pode ter sido gravado. */
  | { em: 'sem-resposta' }
  | { em: 'sessao-vencida' }
  /** Falta aceitar a versão atual dos termos. */
  | { em: 'falta-aceite' }
  /** `proximaVaga` é o dia em Brasília, `AAAA-MM-DD`. */
  | { em: 'limite'; proximaVaga: string }
  | { em: 'nao-editavel' }
  | { em: 'campos-recusados' }
  /** Um envio anterior já tinha publicado, e o que mudou depois dele não entrou (CA-41). */
  | { em: 'ja-publicado'; id: string };

export type ResultadoDoEnvio =
  /** `jaPublicado`: quem gravou foi um envio anterior com a mesma chave, e o deste não entrou. */
  | { em: 'gravado'; id: string; jaPublicado?: true }
  | { em: 'campos-recusados'; erros: Erros }
  /** A pessoa fica em Conferir, onde vê a foto que precisa trocar. */
  | { em: 'fotos-recusadas'; erro: string }
  | Extract<Envio, { em: 'falha' | 'sem-resposta' | 'sessao-vencida' | 'falta-aceite' | 'limite' | 'nao-editavel' }>;

export interface ArquivoEscolhido {
  id: string;
  nome: string;
}

/** O que a tela pede ao aparelho e à API. */
export interface ServicosDaPublicacao<A extends ArquivoEscolhido = ArquivoEscolhido> {
  escolherFotos: (origem: 'camera' | 'galeria') => Promise<A[]>;
  /** Reduz a foto no navegador ou diz por que ela não serve. */
  prepararFoto: (arquivo: A) => Promise<{ foto: FotoDoAnuncio } | { recusa: MotivoDaRecusa }>;
  localizar: () => Promise<
    | ({ em: 'obtida' } & Localizacao)
    | Extract<SituacaoDaLocalizacao, { em: 'negada' | 'indisponivel' | 'imprecisa' | 'fora-do-brasil' }>
  >;
  /** Rejeita quando a lista não vem. */
  listarCidades: (uf: string) => Promise<string[]>;
  /** A `chave` é a mesma a cada envio do mesmo formulário (CA-41). */
  enviar: (rascunho: Rascunho, aoAvancar: (porcentagem: number) => void, chave: string) => Promise<ResultadoDoEnvio>;
}
