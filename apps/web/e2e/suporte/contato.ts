// Harness de "Contato e auditoria" no navegador. Os endereços, os textos, a tabela e as colunas ficam só no primeiro
// bloco deste arquivo.
import pg from 'pg';
import { sistemaComContas, type SistemaComContas } from './autenticacao.js';
import { endereco } from './sistema.js';

export { acao, CAMINHO_DOS_MEUS_ANUNCIOS, item, principal } from './encerramento.js';

// SUPOSTOS: o que a spec não marca vem do protótipo ainda não aprovado da etapa 03. O ticket que definir ajusta aqui.

/** A mesma tabela e as mesmas colunas de `apps/api/test/suporte/contato.ts`. */
const TABELA = 'pedido_de_contato';
const COLUNA = { anuncio: 'anuncio_id', conta: 'conta_id', momento: 'pedido_em' } as const;

export const caminhoDeQuemPediu = (id: string) => `/anuncios/${id}/pedidos`;
/** A versão dos termos anterior à desta feature. */
const VERSAO_ANTERIOR_DOS_TERMOS = '2026-12-25';

export const TEXTO = {
  verContato: 'Ver contato', // Spec.
  reverContato: 'Rever contato', // Spec.
  abrirNoWhatsApp: /^Abrir no WhatsApp/, // Spec; o nome pode avisar que abre em outra aba.
  copiarNumero: 'Copiar número', // Spec.
  tentarDeNovo: 'Tentar de novo', // Spec.
  quemPediu: 'Quem pediu o contato', // Spec.
  contaExcluida: 'Conta excluída', // Spec.
  seuAnuncio: 'Este anúncio é seu', // Spec.
  pedirParaEntrar: 'Entre na sua conta para pedir o contato',
  copiado: 'Número copiado',
  saiuDoAr: 'Este anúncio saiu do ar',
  limite: 'Você poderá pedir outro contato',
  semPedidos: 'Ninguém pediu o contato ainda',
  aindaNaoDisponivel: /ainda não (está )?dispon|ainda não pode ser pedido|ninguém vê o seu contato/i,
  /** O link que leva a "Quem pediu o contato", em "Meus anúncios" e em "Este anúncio é seu". */
  quantidade: (pedidos: number) =>
    pedidos === 0
      ? /^Nenhum pedido de contato/
      : new RegExp(`^${pedidos} ${pedidos === 1 ? 'pedido' : 'pedidos'} de contato`),
};

/** Um trecho de cada alerta, pelo tipo do anúncio (CA-93). A spec fixa o sentido; o protótipo, o texto. */
export const ALERTA = {
  perdido: { aQuemPede: /lugar público/i, aoAnunciante: /cobra para devolver/i },
  encontrado: { aQuemPede: /não pague adiantado para receber/i, aoAnunciante: /prova de que o pet/i },
  doacao: { aQuemPede: /não pague adiantado para adotar/i, aoAnunciante: /lugar público/i },
} as const;

/** A hora do momento em Brasília, como a tela do limite a escreve: "18h40" ou "9h". */
export function horaEscrita(instante: number): RegExp {
  const [horas, minutos] = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })
    .format(instante)
    .split(':');
  return new RegExp(`\\b${Number(horas)}h${minutos === '00' ? '\\b' : minutos}`);
}

// Fim dos supostos.

export interface SistemaDeContato extends SistemaComContas {
  gravarAceiteAnterior(contaId: string): Promise<void>;
  /** SQL direto. Sem conta, é o pedido de quem já a apagou. */
  gravarPedido(contaId: string | null, anuncioId: string, instante?: string): Promise<void>;
  contarPedidos(contaId: string): Promise<number>;
  trocarWhatsapp(anuncioId: string, whatsapp: string): Promise<void>;
  /** SQL direto: tira o anúncio do ar com a página aberta. */
  suspender(anuncioId: string): Promise<void>;
}

let banco: pg.Pool | undefined;

export async function sistemaDeContato(): Promise<SistemaDeContato> {
  const base = await sistemaComContas();
  const conexoes = (banco ??= new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true }));
  return {
    ...base,
    async gravarAceiteAnterior(contaId) {
      await conexoes.query('INSERT INTO aceite (conta_id, versao, aceito_em) VALUES ($1, $2, now())', [
        contaId,
        VERSAO_ANTERIOR_DOS_TERMOS,
      ]);
    },
    async gravarPedido(contaId, anuncioId, instante = new Date().toISOString()) {
      await conexoes.query(
        `INSERT INTO ${TABELA} (${COLUNA.anuncio}, ${COLUNA.conta}, ${COLUNA.momento}) VALUES ($1, $2, $3)`,
        [anuncioId, contaId, instante],
      );
    },
    async contarPedidos(contaId) {
      const { rows } = await conexoes.query<{ total: number }>(
        `SELECT count(*)::int AS total FROM ${TABELA} WHERE ${COLUNA.conta} = $1`,
        [contaId],
      );
      return rows[0]!.total;
    },
    async trocarWhatsapp(anuncioId, whatsapp) {
      await conexoes.query('UPDATE anuncio_contato SET whatsapp = $2 WHERE anuncio_id = $1', [anuncioId, whatsapp]);
    },
    async suspender(anuncioId) {
      await conexoes.query("UPDATE anuncio SET estado = 'suspenso' WHERE id = $1", [anuncioId]);
    },
  };
}
