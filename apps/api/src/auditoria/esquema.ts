import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export type Acao =
  | 'login'
  | 'falha_de_login'
  | 'aceite'
  | 'recusa'
  | 'senha_definida'
  | 'senha_trocada'
  | 'nome_alterado'
  | 'saida_de_todos_os_aparelhos'
  | 'anuncio_publicado'
  | 'anuncio_editado'
  | 'anuncio_encerrado'
  | 'contato_pedido'
  | 'anuncio_liberado'
  | 'anuncio_suspenso';

export type Resultado = 'sucesso' | 'falha';

/**
 * Sem IP, e-mail nem nome, de propósito. Gatilhos da migration recusam alterar um registro e apagar um com menos
 * de 6 meses.
 */
export const registroDeAuditoria = pgTable(
  'registro_de_auditoria',
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    /** Sem chave estrangeira: o registro sobrevive à conta. Vazio quando a conta não é conhecida. */
    contaId: uuid('conta_id'),
    /** Também sem chave estrangeira. Só nas ações sobre um anúncio, e nunca com o conteúdo dele (CA-49). */
    anuncioId: uuid('anuncio_id'),
    acao: text().$type<Acao>().notNull(),
    /** Do relógio da API. */
    momento: timestamp({ withTimezone: true }).notNull(),
    resultado: text().$type<Resultado>().notNull(),
    /** O mesmo que aparece no log da requisição. */
    codigoDaRequisicao: uuid('codigo_da_requisicao').notNull(),
  },
  (t) => [
    check(
      'registro_de_auditoria_acao_valida',
      sql`${t.acao} in ('login', 'falha_de_login', 'aceite', 'recusa', 'senha_definida', 'senha_trocada', 'nome_alterado', 'saida_de_todos_os_aparelhos', 'anuncio_publicado', 'anuncio_editado', 'anuncio_encerrado', 'contato_pedido', 'anuncio_liberado', 'anuncio_suspenso')`,
    ),
    check('registro_de_auditoria_resultado_valido', sql`${t.resultado} in ('sucesso', 'falha')`),
  ],
);
