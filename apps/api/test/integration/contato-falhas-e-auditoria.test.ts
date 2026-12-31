// Repetição, falhas e auditoria do pedido de contato: CA-89 e CA-90.
// Para ativar um teste, confira os nomes em `suporte/contato.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { TRECHOS_PROIBIDOS, type Resposta } from '../suporte/ambiente.js';
import {
  ACAO_DE_PEDIDO,
  anuncioComContato,
  cenarioDeContato,
  esperarContato,
  esperarNoLimite,
  esperarRecusa,
  esperarSemContato,
  gravarPedido,
  HA_UMA_HORA,
  lerPedidos,
  pedidosAnteriores,
  pedirContato,
  registrosDePedido,
  saberSeJaPediu,
} from '../suporte/contato.js';
import { usuarioSemAceite } from '../suporte/identidade.js';
import type { CenarioDePublicacao, CorpoDeRecusa } from '../suporte/publicacao.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';
/** Violação de unicidade no PostgreSQL. */
const PEDIDO_REPETIDO = { code: '23505' };

/** Cada falha devolve a função que a desfaz. */
const FALHAS = [
  { nome: 'a auditoria falhando', provocar: (c: CenarioDePublicacao) => c.impedirAuditoria() },
  {
    nome: 'o banco fora do ar',
    provocar: async (c: CenarioDePublicacao) => {
      await c.derrubarBanco();
      return () => c.restaurarBanco();
    },
  },
  {
    nome: 'o banco sem responder',
    provocar: async (c: CenarioDePublicacao) => {
      await c.silenciarBanco();
      return () => c.restaurarBanco();
    },
  },
];

async function noLimite() {
  const base = await cenarioDeContato();
  const hora = HA_UMA_HORA();
  await pedidosAnteriores(base.cenario, base.interessado.conta.id, base.dono.conta.id, [hora, hora, hora, hora, hora]);
  return base;
}

function esperarLogSemContato(cenario: CenarioDePublicacao) {
  const log = cenario.lerLogs().join('\n');
  for (const trecho of TRECHOS_PROIBIDOS) expect(log).not.toContain(trecho);
}

describe('CA-89 repetir o pedido é seguro', () => {
  test('CA-89 duas vezes em sequência: contato nas duas, um pedido e um registro', async ({ skip }) => {
    skip('pendente: CA-89');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    // Act
    const primeira = await pedirContato(interessado.aparelho, id);
    const gravado = await lerPedidos();
    const segunda = await pedirContato(interessado.aparelho, id);
    // Assert: o momento do pedido é o primeiro.
    esperarContato(primeira);
    esperarContato(segunda);
    expect(await lerPedidos()).toEqual(gravado);
    expect(gravado).toHaveLength(1);
    expect(await registrosDePedido(cenario)).toHaveLength(1);
  });

  test.for([
    { caso: 'com vagas sobrando', anteriores: 0 },
    { caso: 'na última vaga', anteriores: 4 },
  ])('CA-89 cinco toques ao mesmo tempo, $caso: um pedido, um registro e uma vaga', async ({ anteriores }, { skip }) => {
    skip('pendente: CA-89');
    // Arrange
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    const hora = HA_UMA_HORA();
    await pedidosAnteriores(
      cenario,
      interessado.conta.id,
      dono.conta.id,
      Array.from({ length: anteriores }, () => hora),
    );
    // Act
    const respostas = await Promise.all(Array.from({ length: 5 }, () => pedirContato(interessado.aparelho, id)));
    // Assert
    for (const resposta of respostas) esperarContato(resposta);
    expect(await lerPedidos()).toHaveLength(anteriores + 1);
    expect(await registrosDePedido(cenario)).toHaveLength(1);
  });

  test('CA-89 o banco recusa um segundo pedido igual gravado direto', async ({ skip }) => {
    skip('pendente: CA-89');
    // Arrange
    const { interessado, id } = await cenarioDeContato();
    await gravarPedido(interessado.conta.id, id);
    // Act
    const gravacao = gravarPedido(interessado.conta.id, id);
    // Assert
    await expect(gravacao).rejects.toMatchObject(PEDIDO_REPETIDO);
    expect(await lerPedidos()).toHaveLength(1);
  });
});

describe('CA-89 na falha, nada é gravado e o contato não é liberado', () => {
  test.for(FALHAS)('CA-89 com $nome responde 503, sem pedido, registro nem contato; depois, libera', async (falha, { skip }) => {
    skip('pendente: CA-89');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    const desfazer = await falha.provocar(cenario);
    // Act
    let resposta: Resposta;
    try {
      resposta = await pedirContato(interessado.aparelho, id);
    } finally {
      await desfazer();
    }
    // Assert
    expect(resposta.status).toBe(503);
    esperarSemContato(resposta);
    expect(await lerPedidos()).toEqual([]);
    expect(await registrosDePedido(cenario)).toEqual([]);
    esperarLogSemContato(cenario);
    esperarContato(await pedirContato(interessado.aparelho, id));
    expect(await registrosDePedido(cenario)).toHaveLength(1);
  });

  test('CA-89 com a confirmação do banco perdida, responde sem_confirmacao sem o contato, e repetir é seguro', async ({
    skip,
  }) => {
    skip('pendente: CA-89');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Resposta;
    try {
      resposta = await pedirContato(interessado.aparelho, id);
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert: aqui, o banco confirmou.
    esperarRecusa(resposta, 503, 'sem_confirmacao');
    esperarLogSemContato(cenario);
    esperarContato(await pedirContato(interessado.aparelho, id));
    expect(await lerPedidos()).toHaveLength(1);
    expect(await registrosDePedido(cenario)).toHaveLength(1);
  });
});

describe('CA-90 o liberado e o negado pelo limite são auditados, sem nome nem número', () => {
  /** A linha inteira, para nenhuma coluna a mais passar despercebida. */
  const linha = (contaId: string, anuncioId: string, resultado: 'sucesso' | 'falha') => ({
    id: expect.any(String),
    conta_id: contaId,
    anuncio_id: anuncioId,
    acao: ACAO_DE_PEDIDO,
    momento: expect.any(String),
    resultado,
    codigo_da_requisicao: expect.any(String),
  });

  test('CA-90 o pedido liberado grava um registro de sucesso, com a conta e o anúncio', async ({ skip }) => {
    skip('pendente: CA-90');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    // Act
    esperarContato(await pedirContato(interessado.aparelho, id));
    // Assert
    const registros = await registrosDePedido(cenario);
    expect(registros.map((registro) => registro.linha)).toEqual([linha(interessado.conta.id, id, 'sucesso')]);
  });

  test('CA-90 o negado pelo limite grava um registro de falha, com a conta e o anúncio', async ({ skip }) => {
    skip('pendente: CA-90');
    // Arrange
    const { cenario, interessado, id } = await noLimite();
    // Act
    esperarNoLimite(await pedirContato(interessado.aparelho, id));
    // Assert
    const registros = await registrosDePedido(cenario);
    expect(registros.map((registro) => registro.linha)).toEqual([linha(interessado.conta.id, id, 'falha')]);
  });

  test('CA-90 rever, saber se já pediu e as recusas 401, 403 e 404 não geram registro', async ({ skip }) => {
    skip('pendente: CA-90');
    // Arrange: um pedido já feito, gravado direto, sem registro.
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    await gravarPedido(interessado.conta.id, id);
    const encerrado = await anuncioComContato(cenario, dono.conta.id, { estado: 'encerrado' });
    const semAceite = await usuarioSemAceite(cenario);
    // Act
    const respostas = [
      await pedirContato(interessado.aparelho, id),
      await saberSeJaPediu(interessado.aparelho, id),
      await pedirContato(cenario.aparelho(), id),
      await pedirContato(semAceite.aparelho, id),
      await pedirContato(dono.aparelho, id),
      await pedirContato(interessado.aparelho.copiar({ origem: 'http://outro.test' }), id),
      await pedirContato(interessado.aparelho, encerrado),
      await pedirContato(interessado.aparelho, ID_INEXISTENTE),
    ];
    // Assert
    expect(respostas.map(({ status }) => status)).toEqual([200, 200, 401, 403, 403, 403, 404, 404]);
    expect(await registrosDePedido(cenario)).toEqual([]);
  });

  test('CA-90 se o registro do negado não pode ser gravado, responde 503, sem contato', async ({ skip }) => {
    skip('pendente: CA-90');
    // Arrange
    const { cenario, interessado, id } = await noLimite();
    const liberar = await cenario.impedirAuditoria();
    // Act
    let resposta: Resposta;
    try {
      resposta = await pedirContato(interessado.aparelho, id);
    } finally {
      await liberar();
    }
    // Assert
    expect(resposta.status).toBe(503);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('indisponivel');
    esperarSemContato(resposta);
    expect(await lerPedidos()).toHaveLength(5);
    expect(await registrosDePedido(cenario)).toEqual([]);
  });
});
