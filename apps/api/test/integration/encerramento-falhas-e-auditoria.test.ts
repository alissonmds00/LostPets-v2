// Auditoria, log e falhas do encerramento: CA-83, com o RNF-28.
// Para ativar um teste, confira os nomes em `suporte/encerramento.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { CONTATO_SENTINELA, TRECHOS_PROIBIDOS, type Resposta } from '../suporte/ambiente.js';
import {
  ACAO_DE_ENCERRAMENTO,
  encerrar,
  esperarEncerrado,
  lerEncerramento,
  registrosDeEncerramento,
  type Desfecho,
} from '../suporte/encerramento.js';
import { usuarioComAceite } from '../suporte/identidade.js';
import { cenarioDePublicacao, type CenarioDePublicacao, type CorpoDeRecusa } from '../suporte/publicacao.js';

/** Um Encontrado aceita os três desfechos, e `adotado` não aparece por acaso em um log. */
const DESFECHO: Desfecho = 'adotado';
const PALAVRAS_DOS_DESFECHOS = /adotado|reencontrado/i;

async function comAnuncio() {
  const cenario = await cenarioDePublicacao();
  const dono = await usuarioComAceite(cenario);
  const id = await cenario.inserirAnuncioDe(dono.conta.id, { tipo: 'encontrado' });
  await cenario.inserirContato(id, CONTATO_SENTINELA);
  return { cenario, ...dono, id };
}

/** RNF-28: contato, coordenada e desfecho fora do log. */
function esperarLogSemConteudo(cenario: CenarioDePublicacao) {
  const log = cenario.lerLogs().join('\n');
  for (const trecho of TRECHOS_PROIBIDOS) expect(log).not.toContain(trecho);
  expect(log).not.toMatch(PALAVRAS_DOS_DESFECHOS);
}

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

describe('CA-83 o encerramento é auditado, sem o desfecho', () => {
  test('CA-83 grava um registro com a conta e o identificador do anúncio, e mais nada dele', async ({ skip }) => {
    skip('pendente: CA-83');
    // Arrange
    const { cenario, aparelho, conta, id } = await comAnuncio();
    // Act
    esperarEncerrado(await encerrar(aparelho, id, DESFECHO), DESFECHO);
    // Assert: a linha inteira, para nenhuma coluna a mais passar despercebida.
    const registros = await registrosDeEncerramento(cenario);
    expect(registros.map(({ linha }) => linha)).toEqual([
      {
        id: expect.any(String),
        conta_id: conta.id,
        anuncio_id: id,
        acao: ACAO_DE_ENCERRAMENTO,
        momento: expect.any(String),
        resultado: 'sucesso',
        codigo_da_requisicao: expect.any(String),
      },
    ]);
  });

  test('CA-83 RNF-28 contato, coordenada e desfecho ficam fora do log, no sucesso e nas recusas', async ({ skip }) => {
    skip('pendente: CA-83');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    // Act: sucesso, repetição, outro desfecho e desfecho desconhecido.
    const respostas: Resposta[] = [
      await encerrar(aparelho, id, DESFECHO),
      await encerrar(aparelho, id, DESFECHO),
      await encerrar(aparelho, id, 'reencontrado'),
      await encerrar(aparelho, id, 'adotado-ontem' as Desfecho),
    ];
    // Assert
    expect(respostas.map(({ status }) => status >= 500)).toEqual([false, false, false, false]);
    expect(respostas.at(-1)!.status).toBe(400);
    expect(cenario.lerLogs().length).toBeGreaterThan(0);
    esperarLogSemConteudo(cenario);
  });
});

describe('CA-83 na falha, nada muda', () => {
  test.for(FALHAS)('CA-83 com $nome responde 503, sem efeito nem registro; depois, encerra', async (falha, { skip }) => {
    skip('pendente: CA-83');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    const antes = await cenario.despejarAnuncios();
    const desfazer = await falha.provocar(cenario);
    // Act
    let resposta: Resposta;
    try {
      resposta = await encerrar(aparelho, id, DESFECHO);
    } finally {
      await desfazer();
    }
    // Assert
    expect(resposta.status).toBe(503);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeEncerramento(cenario)).toEqual([]);
    esperarLogSemConteudo(cenario);
    esperarEncerrado(await encerrar(aparelho, id, DESFECHO), DESFECHO);
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
  });

  test('CA-83 o banco caindo no meio da gravação não deixa anúncio encerrado nem registro', async ({ skip }) => {
    skip('pendente: CA-83');
    // Arrange: a linha presa segura a transação aberta.
    const { cenario, aparelho, id } = await comAnuncio();
    const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'ativo');
    // Act
    let status: number;
    try {
      const pedido = encerrar(aparelho, id, DESFECHO);
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
      await cenario.derrubarBanco();
      status = (await pedido).status;
    } finally {
      await cenario.restaurarBanco();
      await confirmar();
    }
    // Assert
    expect(status).toBe(503);
    expect(await lerEncerramento(id)).toEqual({ estado: 'ativo', desfecho: null, encerradoEm: null });
    expect(await registrosDeEncerramento(cenario)).toEqual([]);
  });

  test('CA-83 CA-82 com a confirmação do banco perdida, a resposta não nega, e repetir é seguro', async ({ skip }) => {
    skip('pendente: CA-83');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Resposta;
    try {
      resposta = await encerrar(aparelho, id, DESFECHO);
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert: aqui, o banco confirmou.
    expect(resposta.status).toBe(503);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('sem_confirmacao');
    esperarLogSemConteudo(cenario);
    const gravado = await lerEncerramento(id);
    expect(gravado).toMatchObject({ estado: 'encerrado', desfecho: DESFECHO });
    expect(esperarEncerrado(await encerrar(aparelho, id, DESFECHO), DESFECHO)).toBe(gravado.encerradoEm);
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
  });
});
