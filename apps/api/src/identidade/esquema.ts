import { sql } from 'drizzle-orm';
import { boolean, check, date, index, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

export type Papel = 'usuario' | 'administrador';
export type MeioDoLogin = 'google' | 'senha';

const id = () =>
  uuid()
    .primaryKey()
    .default(sql`uuidv7()`);

// Sem padrão no banco: as datas vêm sempre do relógio da API.
const momento = (nome: string) => timestamp(nome, { withTimezone: true }).notNull();

const contaId = () =>
  uuid('conta_id')
    .notNull()
    .references(() => conta.id, { onDelete: 'cascade' });

export const conta = pgTable(
  'conta',
  {
    id: id(),
    nome: text().notNull(),
    email: text().notNull(),
    /** Exigido pelo Better Auth. */
    emailVerificado: boolean('email_verificado').notNull(),
    /** Só muda direto no banco: o Better Auth nem conhece esta coluna. */
    papel: text().$type<Papel>().notNull().default('usuario'),
    criadaEm: momento('criada_em'),
    atualizadaEm: momento('atualizada_em'),
  },
  (t) => [
    // Sempre em minúsculas: a unicidade não diferencia maiúsculas, e a busca pelo e-mail usa o índice.
    unique('conta_email_unico').on(t.email),
    check('conta_email_em_minusculas', sql`${t.email} = lower(${t.email})`),
    check('conta_papel_valido', sql`${t.papel} in ('usuario', 'administrador')`),
  ],
);

/** Um meio de entrar na conta. As chaves de acesso que o Google devolve não têm coluna, de propósito. */
export const credencial = pgTable(
  'credencial',
  {
    id: id(),
    contaId: contaId(),
    /** `google`, ou `credential`, o nome do Better Auth para e-mail e senha. */
    provedor: text().notNull(),
    /** Quem a pessoa é para o provedor. */
    identificador: text().notNull(),
    hashDaSenha: text('hash_da_senha'),
    criadaEm: momento('criada_em'),
    atualizadaEm: momento('atualizada_em'),
  },
  (t) => [
    unique('credencial_identificador_unico').on(t.provedor, t.identificador),
    index('credencial_conta_idx').on(t.contaId),
  ],
);

/** Sem IP nem navegador, de propósito. */
export const sessao = pgTable(
  'sessao',
  {
    id: id(),
    contaId: contaId(),
    /** O que vai no cookie, com a assinatura. */
    chave: text().notNull(),
    meio: text().$type<MeioDoLogin>().notNull(),
    entrouEm: momento('entrou_em'),
    validaAte: momento('valida_ate'),
    atualizadaEm: momento('atualizada_em'),
  },
  (t) => [
    unique('sessao_chave_unica').on(t.chave),
    index('sessao_conta_idx').on(t.contaId),
    check('sessao_meio_valido', sql`${t.meio} in ('google', 'senha')`),
  ],
);

/** O aceite de uma versão dos termos, que inclui a declaração de ter 18 anos ou mais. Um por conta e versão. */
export const aceite = pgTable(
  'aceite',
  {
    id: id(),
    contaId: contaId(),
    versao: date().notNull(),
    aceitoEm: momento('aceito_em'),
  },
  (t) => [unique('aceite_unico_por_versao').on(t.contaId, t.versao)],
);

/** Um erro de senha, ou uma tentativa ainda em conferência. A senha certa apaga as da conta. */
export const tentativaDeSenha = pgTable(
  'tentativa_de_senha',
  {
    id: id(),
    contaId: contaId(),
    momento: momento('momento'),
  },
  (t) => [index('tentativa_de_senha_conta_idx').on(t.contaId)],
);
