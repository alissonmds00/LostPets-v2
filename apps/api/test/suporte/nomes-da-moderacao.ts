// Nomes PROVISÓRIOS de "Moderação de fotos": a spec os deixa para os tickets. Todos ficam só aqui, para os testes de
// integração e os de navegador. Sem importações, para o Playwright também carregar este arquivo.

export const CAMINHO = {
  /** GET com `cursor` e `limite`. */
  fila: '/moderacao/anuncios',
  /** GET, resposta `{ quantidade }`. */
  quantidade: '/moderacao/anuncios/quantidade',
  /** POST `{ fotos: [{ id, coberta }] }`. */
  liberar: (id: string) => `/moderacao/anuncios/${id}/liberacao`,
  /** POST `{ fotos: [id] }`, as que estavam na tela. */
  suspender: (id: string) => `/moderacao/anuncios/${id}/suspensao`,
};
/** Página da fila no site. */
export const PAGINA_DA_FILA = '/moderacao';

export const VARIAVEL = {
  redis: 'REDIS_URL',
  openaiUrl: 'OPENAI_URL',
  openaiChave: 'OPENAI_API_KEY',
  /** Prazo de cada chamada à OpenAI. */
  openaiPrazo: 'OPENAI_PRAZO_EM_MS',
  /** Base da espera entre as 5 tentativas, para o teste não esperar minutos. */
  atrasoEntreTentativas: 'VERIFICACAO_ATRASO_EM_MS',
} as const;

export const CODIGO_ANUNCIO_MUDOU = 'anuncio_mudou';
export const ACAO_DA_DECISAO = { liberado: 'anuncio_liberado', suspenso: 'anuncio_suspenso' } as const;
export const MOTIVO = { retida: 'foto_retida', atrasada: 'verificacao_atrasada' } as const;

/** Coluna de `anuncio_foto` com o resultado, e de `anuncio` com o instante em que entrou em Em análise. */
export const COLUNA = { verificacao: 'verificacao', emAnaliseDesde: 'em_analise_desde' } as const;
export type Verificacao = 'pendente' | 'aprovada' | 'coberta' | 'retida';

/** A versão dos termos anterior à desta feature (a atual de hoje). */
export const VERSAO_ANTERIOR_DOS_TERMOS = '2026-12-31';

// Como o simulador reconhece o caso, sem arquivo violento nem sexual: pelas dimensões, que o navegador e a API
// preservam abaixo de 1200 px ao recriar a foto. Altura 97 marca um caso; a largura diz qual.
export const ALTURA_DO_CASO = 97;
export const FOTO_DE_CASO = {
  retida: { largura: 301, categorias: ['sexual'], atrasoMs: 0 },
  coberta: { largura: 302, categorias: ['violence'], atrasoMs: 0 },
  /** Aprovada, com atraso, para o navegador ter tempo de ver a tela de espera. */
  lenta: { largura: 303, categorias: [], atrasoMs: 4_000 },
} as const;

/** Textos da tela, conforme o protótipo aprovado. */
export const TEXTO = {
  conferindo: 'Estamos conferindo as fotos',
  demorou: 'A conferência ainda não terminou',
  fotoRetida: 'Foto retida',
  meusAnuncios: /Meus anúncios/,
  emAnalise: 'Em análise',
  itemDoMenu: /anúncios? para decidir/i,
  cobrir: /cobrir/i,
  liberar: 'Liberar anúncio',
  liberado: /liberado/i,
  suspender: 'Suspender',
  semVolta: /não (há|tem) (como )?volta/i,
  suspenso: /suspenso/i,
  filaVazia: /nenhum anúncio/i,
  fotoCoberta: /foto coberta/i,
  revelar: /revelar|ver (a )?foto/i,
};
