// O que a `moderacao` precisa das fotos: ela não lê as tabelas daqui (ADR-0005).
import { and, eq, inArray, notExists, sql } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import type { Transacao } from '../banco/transacao.js';
import { anuncio, anuncioFoto, type Verificacao } from './esquema.js';

/** `undefined` se a foto saiu do anúncio ou já tem resultado. */
export async function fotoPorVerificar(banco: Pick<Banco, 'select'>, fotoId: string) {
  const [foto] = await banco
    .select({ anuncioId: anuncioFoto.anuncioId, chave: anuncioFoto.chave })
    .from(anuncioFoto)
    .where(and(eq(anuncioFoto.id, fotoId), eq(anuncioFoto.verificacao, 'pendente')));
  return foto;
}

/** As fotos sem resultado dos anúncios Em análise. */
export async function fotosPendentes(banco: Pick<Banco, 'select'>): Promise<string[]> {
  const fotos = await banco
    .select({ id: anuncioFoto.id })
    .from(anuncioFoto)
    .innerJoin(anuncio, eq(anuncio.id, anuncioFoto.anuncioId))
    .where(and(eq(anuncio.estado, 'em_analise'), eq(anuncioFoto.verificacao, 'pendente')));
  return fotos.map(({ id }) => id);
}

/** Vale o que resolver primeiro: com o anúncio fora de Em análise, ou a foto fora dele ou já com resultado, nada muda. */
export async function gravarVerificacao(
  banco: Pick<Banco, 'transaction'>,
  { anuncioId, fotoId, verificacao }: { anuncioId: string; fotoId: string; verificacao: Exclude<Verificacao, 'pendente'> },
): Promise<void> {
  await banco.transaction(async (transacao) => {
    // A edição apaga e recria as linhas das fotos: sem esta trava, o resultado gravado durante uma se perderia. Ela também
    // põe em fila os resultados das duas últimas fotos, para o segundo ver o primeiro.
    const [atual] = await transacao
      .select({ estado: anuncio.estado })
      .from(anuncio)
      .where(eq(anuncio.id, anuncioId))
      .for('update');
    if (atual?.estado !== 'em_analise') return;
    await transacao
      .update(anuncioFoto)
      .set({ verificacao })
      .where(and(eq(anuncioFoto.id, fotoId), eq(anuncioFoto.verificacao, 'pendente')));
    await ativarSePassou(transacao, anuncioId);
  });
}

/** Deixa Ativo o anúncio Em análise sem foto pendente nem retida. Quem chama já travou a linha dele. */
export async function ativarSePassou(transacao: Transacao, anuncioId: string): Promise<void> {
  const porResolver = transacao
    .select({ id: anuncioFoto.id })
    .from(anuncioFoto)
    .where(and(eq(anuncioFoto.anuncioId, anuncioId), inArray(anuncioFoto.verificacao, ['pendente', 'retida'])));
  await transacao
    .update(anuncio)
    .set({ estado: 'ativo', emAnaliseDesde: null })
    .where(and(eq(anuncio.id, anuncioId), eq(anuncio.estado, 'em_analise'), notExists(porResolver)));
}

/**
 * Trava o anúncio até o fim da transação, para a decisão do administrador valer sobre o que foi conferido aqui.
 * `undefined` se ele não existe; `fotos` são os identificadores das atuais.
 */
export async function travarParaDecidir(transacao: Transacao, anuncioId: string, conferirPrazo: () => void) {
  const [atual] = await transacao
    .select({ estado: anuncio.estado })
    .from(anuncio)
    .where(eq(anuncio.id, anuncioId))
    .for('update');
  if (!atual) return undefined;
  conferirPrazo();
  const fotos = await transacao
    .select({ id: anuncioFoto.id })
    .from(anuncioFoto)
    .where(eq(anuncioFoto.anuncioId, anuncioId));
  return { emAnalise: atual.estado === 'em_analise', fotos: fotos.map(({ id }) => id) };
}

/** Cobre as fotos de `cobertas`, aprova as outras e deixa o anúncio Ativo. Só depois de `travarParaDecidir`. */
export async function gravarLiberacao(
  transacao: Transacao,
  anuncioId: string,
  cobertas: string[],
  conferirPrazo: () => void,
): Promise<void> {
  await transacao
    .update(anuncioFoto)
    .set({ verificacao: sql`case when ${inArray(anuncioFoto.id, cobertas)} then 'coberta' else 'aprovada' end` })
    .where(eq(anuncioFoto.anuncioId, anuncioId));
  conferirPrazo();
  await ativarSePassou(transacao, anuncioId);
}

/** Tira o anúncio de vez; o resultado das fotos fica como está (CA-103). Só depois de `travarParaDecidir`. */
export async function gravarSuspensao(transacao: Transacao, anuncioId: string): Promise<void> {
  await transacao.update(anuncio).set({ estado: 'suspenso', emAnaliseDesde: null }).where(eq(anuncio.id, anuncioId));
}
