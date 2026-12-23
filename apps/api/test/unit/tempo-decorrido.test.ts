// CA-16: único teste unitário previsto pela spec (muitas combinações de data).
// TODO(ticket da lista): trocar a função local pelo import da implementação e mover este
// arquivo para junto dela (ver o plano de testes).
import { expect, test } from 'vitest';
import type { Tipo } from '../suporte/contrato.js';

interface DatasDoAnuncio {
  tipo: Tipo;
  dataDoOcorrido?: string;
  publicadoEm: string;
}

function tempoDecorrido(_anuncio: DatasDoAnuncio, _agora: Date): string {
  throw new Error('TODO: importar a implementação');
}

const perdidoEm = (dataDoOcorrido: string): DatasDoAnuncio => ({
  tipo: 'perdido',
  dataDoOcorrido,
  publicadoEm: `${dataDoOcorrido}T15:00:00Z`,
});

test.for([
  { nome: 'mesmo dia', anuncio: perdidoEm('2026-03-10'), agora: '2026-03-10T15:00:00Z', esperado: 'hoje' },
  {
    nome: 'um segundo antes da meia-noite em São Paulo (já é o dia seguinte em UTC)',
    anuncio: perdidoEm('2026-03-10'),
    agora: '2026-03-11T02:59:59Z',
    esperado: 'hoje',
  },
  {
    nome: 'meia-noite em São Paulo',
    anuncio: perdidoEm('2026-03-10'),
    agora: '2026-03-11T03:00:00Z',
    esperado: 'há 1 dia',
  },
  { nome: 'dois dias', anuncio: perdidoEm('2026-03-10'), agora: '2026-03-12T12:00:00Z', esperado: 'há 2 dias' },
  { nome: 'virada de mês', anuncio: perdidoEm('2026-02-28'), agora: '2026-03-01T12:00:00Z', esperado: 'há 1 dia' },
  { nome: 'ano bissexto', anuncio: perdidoEm('2028-02-28'), agora: '2028-03-01T12:00:00Z', esperado: 'há 2 dias' },
  { nome: 'virada de ano', anuncio: perdidoEm('2025-12-31'), agora: '2026-01-01T12:00:00Z', esperado: 'há 1 dia' },
  {
    nome: 'Encontrado conta pela data do ocorrido, não pela publicação',
    anuncio: { tipo: 'encontrado', dataDoOcorrido: '2026-03-01', publicadoEm: '2026-03-09T12:00:00Z' },
    agora: '2026-03-10T12:00:00Z',
    esperado: 'há 9 dias',
  },
  {
    nome: 'Doação conta pela publicação, convertida para São Paulo',
    anuncio: { tipo: 'doacao', publicadoEm: '2026-03-10T02:00:00Z' },
    agora: '2026-03-10T12:00:00Z',
    esperado: 'há 1 dia',
  },
] satisfies { nome: string; anuncio: DatasDoAnuncio; agora: string; esperado: string }[])(
  'CA-16 tempo decorrido: $nome',
  (caso, { skip }) => {
    skip('pendente: CA-16');
    expect(tempoDecorrido(caso.anuncio, new Date(caso.agora))).toBe(caso.esperado);
  },
);

/** Texto do detalhe: tempo decorrido e a data, com o ano só quando não é o corrente em São Paulo. */
function tempoDecorridoComData(_anuncio: DatasDoAnuncio, _agora: Date): string {
  throw new Error('TODO: importar a implementação');
}

test.for([
  {
    nome: 'data do ocorrido não desloca um dia pelo fuso',
    anuncio: perdidoEm('2026-12-21'),
    agora: '2026-12-23T12:00:00Z',
    esperado: 'há 2 dias (21 de dezembro)',
  },
  {
    nome: 'hoje também leva a data',
    anuncio: perdidoEm('2026-12-23'),
    agora: '2026-12-23T12:00:00Z',
    esperado: 'hoje (23 de dezembro)',
  },
  {
    nome: 'Doação mostra o dia da publicação em São Paulo, não em UTC',
    anuncio: { tipo: 'doacao', publicadoEm: '2026-03-10T02:00:00Z' },
    agora: '2026-03-10T12:00:00Z',
    esperado: 'há 1 dia (9 de março)',
  },
  {
    nome: 'ano anterior aparece na data',
    anuncio: perdidoEm('2026-12-31'),
    agora: '2027-01-02T12:00:00Z',
    esperado: 'há 2 dias (31 de dezembro de 2026)',
  },
  {
    nome: 'ano corrente é o de São Paulo, não o de UTC',
    anuncio: perdidoEm('2026-12-31'),
    agora: '2027-01-01T02:00:00Z',
    esperado: 'hoje (31 de dezembro)',
  },
] satisfies { nome: string; anuncio: DatasDoAnuncio; agora: string; esperado: string }[])(
  'CA-16 detalhe com data: $nome',
  (caso, { skip }) => {
    skip('pendente: CA-16');
    expect(tempoDecorridoComData(caso.anuncio, new Date(caso.agora))).toBe(caso.esperado);
  },
);
