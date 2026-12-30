// Harness de "Gerir anúncio" no navegador. A spec deixa os nomes para os tickets: o que é SUPOSTO fica só no primeiro
// bloco deste arquivo, para o ticket ajustar em um ponto.
import type { Page } from '@playwright/test';
import pg from 'pg';
import { sistemaComContas, type SistemaComContas } from './autenticacao.js';
import { endereco } from './sistema.js';

// SUPOSTOS. Os textos vêm do protótipo aprovado na etapa 03; os que a spec fixa estão marcados.

/** As colunas do encerramento, as mesmas de `apps/api/test/suporte/encerramento.ts`. */
const COLUNA = { desfecho: 'desfecho', data: 'encerrado_em' } as const;

export const caminhoDeEncerrar = (id: string) => `/anuncios/${id}/encerrar`; // Spec.
export const CAMINHO_DOS_MEUS_ANUNCIOS = '/meus-anuncios'; // Spec.

export const ROTULO_DO_DESFECHO = { reencontrado: 'Reencontrado', adotado: 'Adotado', outro: 'Outro' } as const;
export type Desfecho = keyof typeof ROTULO_DO_DESFECHO;

export const TEXTO = {
  pergunta: 'O que aconteceu?', // Spec.
  semAnuncios: 'Você ainda não publicou nenhum anúncio', // Spec.
  encerrar: 'Encerrar anúncio', // Spec: o do bloco do anunciante e o do botão final.
  tentarDeNovo: 'Tentar de novo', // Spec.
  publicar: 'Publicar anúncio',
  verMeusAnuncios: 'Ver meus anúncios',
  semEscolha: 'Escolha o que aconteceu para encerrar.',
  naoDaParaDesfazer: 'Não dá para desfazer',
  vagaNaoVolta: 'A vaga usada no seu limite de anúncios não volta',
  confirmacao: 'Anúncio encerrado',
  jaEncerrado: 'Este anúncio já foi encerrado',
  indisponivel: 'Este anúncio não está disponível',
  publicadoEm: (dia: string) => `Publicado em ${dia}`,
  desfechoEData: (desfecho: Desfecho, dia: string) => `${ROTULO_DO_DESFECHO[desfecho]}, em ${dia}`,
};

/** Um item de "Meus anúncios". */
export const item = (page: Page, titulo: string) =>
  principal(page)
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: titulo }) });

/** O nome do link pode levar o título junto, para leitores de tela. */
export const EDITAR = /^Editar/;
export const ENCERRAR = /^Encerrar/;

// Fim dos supostos.

export const principal = (page: Page) => page.getByRole('main');

/** Link ou botão: a spec não diz qual. */
export function acao(page: Page, nome: string | RegExp) {
  const opcoes = typeof nome === 'string' ? { name: nome, exact: true } : { name: nome };
  return page.getByRole('link', opcoes).or(page.getByRole('button', opcoes));
}

/** Toca no rótulo, como a pessoa: o botão de rádio em si fica escondido. */
export async function marcarDesfecho(page: Page, desfecho: Desfecho) {
  const opcao = page.getByRole('radio', { name: ROTULO_DO_DESFECHO[desfecho], exact: true });
  await page.locator('label').filter({ has: opcao }).click();
}

export const radioDoDesfecho = (page: Page, desfecho: Desfecho) =>
  page.getByRole('radio', { name: ROTULO_DO_DESFECHO[desfecho], exact: true });

export interface SistemaDeEncerramento extends SistemaComContas {
  /** Aceite só da versão anterior dos termos, de 2026-12-23. */
  gravarAceiteAnterior(contaId: string): Promise<void>;
  /**
   * SQL direto, em um comando só: o banco recusa Encerrado sem desfecho e data. Serve para preparar a lista e para
   * fazer de outro aparelho que encerrou primeiro.
   */
  encerrarPeloBanco(anuncioId: string, desfecho: Desfecho, instante?: string): Promise<void>;
  lerEncerramento(anuncioId: string): Promise<{ estado: string; desfecho: string | null }>;
}

let banco: pg.Pool | undefined;

export async function sistemaDeEncerramento(): Promise<SistemaDeEncerramento> {
  const base = await sistemaComContas();
  const conexoes = (banco ??= new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true }));
  return {
    ...base,
    async gravarAceiteAnterior(contaId) {
      await conexoes.query("INSERT INTO aceite (conta_id, versao, aceito_em) VALUES ($1, '2026-12-23', now())", [contaId]);
    },
    async encerrarPeloBanco(anuncioId, desfecho, instante = new Date().toISOString()) {
      await conexoes.query(
        `UPDATE anuncio SET estado = 'encerrado', ${COLUNA.desfecho} = $2, ${COLUNA.data} = $3 WHERE id = $1`,
        [anuncioId, desfecho, instante],
      );
    },
    async lerEncerramento(anuncioId) {
      const { rows } = await conexoes.query<{ estado: string; desfecho: string | null }>(
        `SELECT estado, ${COLUNA.desfecho} AS desfecho FROM anuncio WHERE id = $1`,
        [anuncioId],
      );
      return rows[0]!;
    },
  };
}
