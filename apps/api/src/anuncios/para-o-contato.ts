// O que o `contato` precisa de um anúncio: ele não lê as tabelas daqui (ADR-0005).
import { and, eq, inArray } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import { anuncio, anuncioContato } from './esquema.js';

/**
 * Estado, anunciante e contato, ou `undefined` se não existe. A linha do anúncio fica travada até o fim da transação: o
 * pedido e o encerramento, que usa `FOR UPDATE`, entram um de cada vez (CA-86).
 */
export async function anuncioParaOContato(transacao: Pick<Banco, 'select'>, id: string) {
  const [atual] = await transacao
    .select({
      estado: anuncio.estado,
      contaId: anuncio.contaId,
      nome: anuncioContato.nome,
      whatsapp: anuncioContato.whatsapp,
    })
    .from(anuncio)
    .innerJoin(anuncioContato, eq(anuncioContato.anuncioId, anuncio.id))
    .where(eq(anuncio.id, id))
    .for('share', { of: anuncio });
  return atual;
}

/** `undefined` se não existe; `contaId` vazio no anúncio sem anunciante. Vale em qualquer estado (CA-91). */
export async function anuncianteDoAnuncio(banco: Pick<Banco, 'select'>, id: string) {
  const [atual] = await banco.select({ contaId: anuncio.contaId }).from(anuncio).where(eq(anuncio.id, id));
  return atual;
}

/** Dos identificadores dados, os dos anúncios da conta (CA-92). */
export async function anunciosDaConta(banco: Pick<Banco, 'select'>, contaId: string, ids: string[]): Promise<string[]> {
  const linhas = await banco
    .select({ id: anuncio.id })
    .from(anuncio)
    .where(and(eq(anuncio.contaId, contaId), inArray(anuncio.id, ids)));
  return linhas.map(({ id }) => id);
}
