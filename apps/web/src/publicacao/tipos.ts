import type {
  CepConsultado,
  CidadeSugerida,
  Especie,
  LimiteDeAnuncios,
  Localizacao,
  MotivoDaFoto,
  Porte,
  Sexo,
  Tipo,
} from '@lost-pets/contracts';

export const PASSOS = ['tipo', 'fotos', 'pet', 'local', 'textos', 'conferir'] as const;
export type Passo = (typeof PASSOS)[number];

export interface FotoDoAnuncio {
  id: string;
  /** Para mostrar na tela: a do arquivo preparado ou, na edição, a já publicada. */
  url: string;
  /** O que será enviado. Ausente na foto já publicada. */
  arquivo?: Blob;
}

/** Um CEP consultado, só com os dígitos, e o lugar dele. */
export type ResultadoDoCep = { cep: string } & CepConsultado;

type PontoDoAparelho = Extract<Localizacao, { origem: 'aparelho' }>;

/**
 * O ponto já arredondado no navegador, o CEP consultado, a cidade escolhida por quem não sabe o CEP ou, na edição, o que
 * o anúncio já tem e a tela não recebe.
 */
export type LocalizacaoDoAnuncio = PontoDoAparelho | ResultadoDoCep | { origem: 'cidade' } | { origem: 'anuncio' };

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

/** A consulta recusada por falta de sessão (401) ou do aceite atual dos termos (403). */
export type SemAcesso = 'sessao-vencida' | 'falta-aceite';

export type SituacaoDaLocalizacao =
  | { em: 'sem-resposta' }
  | { em: 'perto' }
  /** `cepRecusado`: o CEP do envio não está na tabela, e nada foi gravado (CA-55). */
  | { em: 'longe'; cepRecusado?: true }
  | { em: 'buscando' }
  | { em: 'negada' }
  | { em: 'indisponivel' }
  | { em: 'imprecisa'; margemEmMetros: number }
  | { em: 'fora-do-brasil' }
  /** Há um ponto no rascunho, do aparelho ou do anúncio. O CEP consultado fica em `longe`. `sugerida`: a cidade do ponto (CA-61). */
  | { em: 'obtida'; sugerida?: CidadeSugerida; semAcesso?: SemAcesso };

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
  | { em: 'limite'; proximaVaga: string; limite: LimiteDeAnuncios }
  | { em: 'nao-editavel' }
  | { em: 'campos-recusados' }
  /** Um envio anterior já tinha publicado, e o que mudou depois dele não entrou (CA-41). */
  | { em: 'ja-publicado'; id: string };

export type ResultadoDoEnvio =
  /** `jaPublicado`: quem gravou foi um envio anterior com a mesma chave, e o deste não entrou. */
  | { em: 'gravado'; id: string; jaPublicado?: true }
  | { em: 'campos-recusados'; erros: Erros }
  /** O CEP não está na tabela: a pessoa volta a Onde e quando (CA-55). */
  | { em: 'cep-recusado' }
  /** A pessoa fica em Conferir, onde vê a foto que precisa trocar. */
  | { em: 'fotos-recusadas'; erro: string }
  | Extract<Envio, { em: 'falha' | 'sem-resposta' | 'sessao-vencida' | 'falta-aceite' | 'limite' | 'nao-editavel' }>;

export type ResultadoDaLocalizacao =
  | ({ em: 'obtida' } & Omit<PontoDoAparelho, 'origem'>)
  | Extract<SituacaoDaLocalizacao, { em: 'negada' | 'indisponivel' | 'imprecisa' | 'fora-do-brasil' }>;

/** Publica ou salva a edição. A `chave` é a mesma a cada envio do mesmo formulário (CA-41). */
export type Enviar = (
  rascunho: Rascunho,
  aoAvancar: (porcentagem: number) => void,
  chave: string,
) => Promise<ResultadoDoEnvio>;
