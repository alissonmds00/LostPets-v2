import type { Desfecho, Especie, OrigemDoPonto, Porte, Sexo, Tipo } from '@lost-pets/contracts';
import { sql } from 'drizzle-orm';
import {
  check,
  date,
  geometry,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

/** Só `ativo` é visível ao público. */
export type Estado = 'em_analise' | 'ativo' | 'encerrado' | 'expirado' | 'suspenso';

/** O resultado da verificação de cada foto. */
export type Verificacao = 'pendente' | 'aprovada' | 'coberta' | 'retida';

const id = () =>
  uuid()
    .primaryKey()
    .default(sql`uuidv7()`);

// A tabela é de `identidade`, e nada aqui a lê: este recorte, não exportado, só declara a chave estrangeira.
const conta = pgTable('conta', { id: uuid().primaryKey() });

// As regras de domínio valem no banco (CA-18): nenhum caminho de gravação as contorna.
export const anuncio = pgTable(
  'anuncio',
  {
    id: id(),
    tipo: text().$type<Tipo>().notNull(),
    estado: text().$type<Estado>().notNull(),
    titulo: text().notNull(),
    descricao: text().notNull(),
    especie: text().$type<Especie>().notNull(),
    nome: text(),
    sexo: text().$type<Sexo>(),
    porte: text().$type<Porte>(),
    cor: text(),
    pontoDeReferencia: text('ponto_de_referencia'),
    bairro: text().notNull(),
    cidade: text().notNull(),
    uf: text().notNull(),
    /** Nunca o ponto exato (ADR-0002). O drizzle-kit omite o SRID; a migration o traz escrito à mão. */
    localizacaoAproximada: geometry('localizacao_aproximada', { type: 'point', mode: 'xy', srid: 4326 }).notNull(),
    origemDoPonto: text('origem_do_ponto').$type<OrigemDoPonto>().notNull(),
    dataDoOcorrido: date('data_do_ocorrido', { mode: 'string' }),
    publicadoEm: timestamp('publicado_em', { withTimezone: true }).notNull(),
    desfecho: text().$type<Desfecho>(),
    /** Do relógio da API. */
    encerradoEm: timestamp('encerrado_em', { withTimezone: true }),
    /** Quando entrou em Em análise. */
    emAnaliseDesde: timestamp('em_analise_desde', { withTimezone: true }),
    /** Vazio só fora do ar, depois que a conta é apagada (CA-50). */
    contaId: uuid('conta_id').references(() => conta.id, { onDelete: 'set null' }),
    /** Gerada pela tela (CA-41). Vazia nos anúncios que não vieram de um envio, como os exemplos. */
    chaveDoEnvio: uuid('chave_do_envio'),
  },
  // `nullsFirst` é a ordem do `ORDER BY ... DESC`; sem ela, o PostgreSQL não usa o índice.
  (t) => [
    index('anuncio_lista_idx')
      .on(t.publicadoEm.desc().nullsFirst(), t.id.desc().nullsFirst())
      .where(sql`${t.estado} = 'ativo'`),
    index('anuncio_lista_por_tipo_idx')
      .on(t.tipo, t.publicadoEm.desc().nullsFirst(), t.id.desc().nullsFirst())
      .where(sql`${t.estado} = 'ativo'`),
    // Para o raio. A consulta tem de usar esta mesma expressão, senão o índice é ignorado (CA-74).
    index('anuncio_local_idx').using('gist', sql`(${t.localizacaoAproximada}::geography)`),
    index('anuncio_conta_idx').on(t.contaId, t.publicadoEm),
    // Para a fila do administrador (RNF-35), com a mesma expressão da consulta.
    index('anuncio_fila_idx')
      .on(sql`coalesce(${t.emAnaliseDesde}, ${t.publicadoEm})`, t.id)
      .where(sql`${t.estado} = 'em_analise'`),
    // Por conta: a chave de outra não interfere. Onde uma das duas é vazia, o banco não compara.
    unique('anuncio_chave_do_envio_unica').on(t.contaId, t.chaveDoEnvio),
    check('anuncio_dono_obrigatorio', sql`${t.contaId} is not null or ${t.estado} not in ('ativo', 'em_analise')`),
    check('anuncio_tipo_valido', sql`${t.tipo} in ('perdido', 'encontrado', 'doacao')`),
    check(
      'anuncio_estado_valido',
      sql`${t.estado} in ('em_analise', 'ativo', 'encerrado', 'expirado', 'suspenso')`,
    ),
    check(
      'anuncio_encerramento_completo',
      sql`(${t.estado} = 'encerrado') = (${t.desfecho} is not null) and (${t.estado} = 'encerrado') = (${t.encerradoEm} is not null)`,
    ),
    // Sem desfecho, `case` dá nulo e passa: quem o exige é a regra acima.
    check(
      'anuncio_desfecho_conforme_tipo',
      sql`case ${t.desfecho} when 'reencontrado' then ${t.tipo} <> 'doacao' when 'adotado' then ${t.tipo} <> 'perdido' else ${t.desfecho} = 'outro' end`,
    ),
    check('anuncio_especie_valida', sql`${t.especie} in ('cachorro', 'gato', 'outro')`),
    check('anuncio_origem_do_ponto_valida', sql`${t.origemDoPonto} in ('aparelho', 'cep', 'cidade')`),
    check('anuncio_sexo_valido', sql`${t.sexo} in ('macho', 'femea')`),
    check('anuncio_porte_valido', sql`${t.porte} in ('pequeno', 'medio', 'grande')`),
    check('anuncio_titulo_tamanho', sql`char_length(${t.titulo}) <= 80`),
    check('anuncio_descricao_tamanho', sql`char_length(${t.descricao}) <= 1000`),
    check('anuncio_ponto_de_referencia_tamanho', sql`char_length(${t.pontoDeReferencia}) <= 120`),
    check('anuncio_data_do_ocorrido_conforme_tipo', sql`(${t.tipo} = 'doacao') = (${t.dataDoOcorrido} is null)`),
    check(
      'anuncio_data_do_ocorrido_ate_a_publicacao',
      sql`${t.dataDoOcorrido} <= (${t.publicadoEm} at time zone 'America/Sao_Paulo')::date`,
    ),
  ],
);

export const anuncioFoto = pgTable(
  'anuncio_foto',
  {
    id: id(),
    anuncioId: uuid('anuncio_id')
      .notNull()
      .references(() => anuncio.id),
    ordem: smallint().notNull(),
    /** Chave no bucket; a URL pública é montada na leitura. */
    chave: text().notNull(),
    verificacao: text().$type<Verificacao>().notNull().default('pendente'),
  },
  // Ordem única entre 1 e 5 limita as fotos a 5, sem gatilho nem corrida entre gravações.
  (t) => [
    unique('anuncio_foto_ordem_unica').on(t.anuncioId, t.ordem),
    check('anuncio_foto_ordem_valida', sql`${t.ordem} between 1 and 5`),
    check('anuncio_foto_verificacao_valida', sql`${t.verificacao} in ('pendente', 'aprovada', 'coberta', 'retida')`),
  ],
);

/** À parte de `anuncio`: nenhuma consulta pública toca esta tabela (CA-09). */
export const anuncioContato = pgTable(
  'anuncio_contato',
  {
    id: id(),
    anuncioId: uuid('anuncio_id')
      .notNull()
      .references(() => anuncio.id),
    nome: text().notNull(),
    whatsapp: text().notNull(),
  },
  (t) => [unique('anuncio_contato_anuncio_unico').on(t.anuncioId)],
);
