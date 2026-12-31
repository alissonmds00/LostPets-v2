// Pedir e rever o contato: CA-85, CA-86, CA-88 e a parte do CA-93 que vale para a API.
// Para ativar um teste, confira os nomes em `suporte/contato.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { ESTADOS_NAO_ATIVOS, TRECHOS_PROIBIDOS, type Resposta } from '../suporte/ambiente.js';
import {
  anuncioComContato,
  CAMPO_JA_PEDIU,
  cenarioDeContato,
  CODIGO,
  esperarContato,
  esperarRecusa,
  esperarSemContato,
  lerPedidos,
  pedidosAnteriores,
  pedirContagem,
  pedirContato,
  pedirQuemPediu,
  registrosDePedido,
  saberSeJaPediu,
  trocarContato,
  VERSAO_ANTERIOR_DOS_TERMOS,
} from '../suporte/contato.js';
import { encerrar } from '../suporte/encerramento.js';
import { esperarSucesso, usuarioComAceite, usuarioSemAceite, type Aparelho } from '../suporte/identidade.js';
import {
  anunciosDe,
  cenarioDePublicacao,
  esperarCamposRecusados,
  novoEnvio,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';

const TIPOS = ['perdido', 'encontrado', 'doacao'] as const;
const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';
const OUTRO_CONTATO = { nome: 'Raimunda Novidade', whatsapp: '+5571912345678' };

/** Recusado sem efeito: nenhum pedido e nenhum registro. */
async function esperarSemEfeito(cenario: CenarioDePublicacao) {
  expect(await lerPedidos()).toEqual([]);
  expect(await registrosDePedido(cenario)).toEqual([]);
}

function esperarSemCache(resposta: Resposta) {
  expect(resposta.cabecalhos['cache-control']).toMatch(/no-store/);
}

/**
 * Dois pedidos presos na linha do anúncio, o primeiro na frente, soltos juntos. Devolve as respostas na ordem dos
 * pedidos.
 */
async function emFila(
  cenario: CenarioDePublicacao,
  id: string,
  primeiro: () => Promise<Resposta>,
  segundo: () => Promise<Resposta>,
): Promise<[Resposta, Resposta]> {
  const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'ativo');
  const pedidos: Promise<Resposta>[] = [];
  try {
    pedidos.push(primeiro());
    await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
    pedidos.push(segundo());
    await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(2);
  } finally {
    await confirmar();
  }
  return (await Promise.all(pedidos)) as [Resposta, Resposta];
}

describe('CA-85 quem tem o aceite atual recebe na hora o contato de um anúncio Ativo', () => {
  test.for(TIPOS)('CA-85 em %s, vêm o nome e o número, e fica um pedido', async (tipo, { skip }) => {
    skip('pendente: CA-85');
    // Arrange
    const { interessado, id } = await cenarioDeContato({ tipo });
    const inicio = Date.now();
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert: com folga para o relógio do Docker, que dá saltos.
    esperarContato(resposta);
    const pedidos = await lerPedidos();
    expect(pedidos).toEqual([{ anuncioId: id, contaId: interessado.conta.id, pedidoEm: expect.any(Date) }]);
    expect(Math.abs(pedidos[0]!.pedidoEm.getTime() - inicio)).toBeLessThan(60_000);
  });

  test('CA-85 o anunciante não precisa ter aceitado a versão nova dos termos', async ({ skip }) => {
    skip('pendente: CA-85');
    // Arrange
    const cenario = await cenarioDePublicacao();
    expect(await cenario.versaoAtualDosTermos()).not.toBe(VERSAO_ANTERIOR_DOS_TERMOS);
    const dono = await usuarioSemAceite(cenario);
    await cenario.gravarAceite(dono.conta.id, VERSAO_ANTERIOR_DOS_TERMOS);
    const id = await anuncioComContato(cenario, dono.conta.id);
    const interessado = await usuarioComAceite(cenario);
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    esperarContato(resposta);
  });

  test('CA-85 RNF-32 contato e nomes ficam fora dos logs e das respostas públicas, e a resposta não tem cache', async ({
    skip,
  }) => {
    skip('pendente: CA-85');
    // Arrange
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    // Act: sucesso, revisão e recusas.
    const comContato = [await pedirContato(interessado.aparelho, id), await pedirContato(interessado.aparelho, id)];
    const recusas = [
      await pedirContato(cenario.aparelho(), id),
      await pedirContato(dono.aparelho, id),
      await pedirContato(interessado.aparelho, ID_INEXISTENTE),
    ];
    const publicas = [await interessado.aparelho.get('/anuncios'), await interessado.aparelho.get(`/anuncios/${id}`)];
    // Assert
    for (const resposta of comContato) esperarContato(resposta);
    expect(recusas.map(({ status }) => status)).toEqual([401, 403, 404]);
    for (const resposta of [...comContato, ...recusas]) esperarSemCache(resposta);
    for (const resposta of publicas) {
      expect(resposta.status).toBe(200);
      esperarSemContato(resposta);
    }
    const log = cenario.lerLogs().join('\n');
    expect(log.length).toBeGreaterThan(0);
    for (const trecho of [...TRECHOS_PROIBIDOS, 'Quitéria', 'Passarinho']) expect(log).not.toContain(trecho);
  });

  test('CA-85 os contatos dos exemplos usam o DDD 00, que não existe', async ({ skip }) => {
    skip('pendente: CA-85');
    // Arrange
    const cenario = await cenarioDePublicacao();
    await cenario.executarSeed();
    const interessado = await usuarioComAceite(cenario);
    const [primeiro] = (await cenario.get('/anuncios')).json<{ itens: { id: string }[] }>().itens;
    // Act
    const resposta = await pedirContato(interessado.aparelho, primeiro!.id);
    // Assert: o recebido e todos os gravados.
    expect(resposta.status).toBe(200);
    expect(resposta.json<{ whatsapp: string }>().whatsapp).toMatch(/^\+5500\d{8,9}$/);
    for (const { id } of await cenario.lerAnuncios()) {
      expect((await cenario.lerContato(id))!.whatsapp).toMatch(/^\+5500/);
    }
  });

  test('CA-85 a publicação continua recusando o DDD 00', async ({ skip }) => {
    skip('pendente: CA-85');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio({ contato: { nome: 'Joana Prado', whatsapp: '(00) 90000-0001' } });
    // Act
    const resposta = await anunciosDe(aparelho).publicar(envio);
    // Assert
    esperarCamposRecusados(resposta, 'contato.whatsapp');
  });
});

describe('CA-86 quem não pode pedir é recusado sem efeito', () => {
  test('CA-86 sem sessão responde 401', async ({ skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, id } = await cenarioDeContato();
    // Act
    const resposta = await pedirContato(cenario.aparelho(), id);
    // Assert
    esperarRecusa(resposta, 401, 'sem_sessao');
    await esperarSemEfeito(cenario);
  });

  test('CA-86 sem nenhum aceite responde 403', async ({ skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, id } = await cenarioDeContato();
    const { aparelho } = await usuarioSemAceite(cenario);
    // Act
    const resposta = await pedirContato(aparelho, id);
    // Assert
    esperarRecusa(resposta, 403, 'falta_aceite');
    await esperarSemEfeito(cenario);
  });

  test('CA-86 o pedido vindo de outro site responde 403', async ({ skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    // Act
    const resposta = await pedirContato(interessado.aparelho.copiar({ origem: 'http://outro.test' }), id);
    // Assert
    esperarRecusa(resposta, 403, 'origem_recusada');
    await esperarSemEfeito(cenario);
  });

  test.for([
    { caso: 'o anunciante', administrador: false, estado: 'ativo' },
    { caso: 'o anunciante que é administrador', administrador: true, estado: 'ativo' },
    { caso: 'o anunciante, com o anúncio fora do ar,', administrador: false, estado: 'encerrado' },
  ] as const)('CA-86 $caso não pede o do próprio anúncio: 403', async ({ administrador, estado }, { skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, dono, id } = await cenarioDeContato({ estado });
    if (administrador) await cenario.concederPapelDeAdministrador(dono.conta.id);
    // Act
    const resposta = await pedirContato(dono.aparelho, id);
    // Assert
    esperarRecusa(resposta, 403, CODIGO.proprioAnuncio);
    await esperarSemEfeito(cenario);
  });

  test.for(ESTADOS_NAO_ATIVOS)('CA-86 o anúncio %s responde 404, igual ao inexistente', async (estado, { skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato({ estado });
    const inexistente = (await pedirContato(interessado.aparelho, ID_INEXISTENTE)).json<CorpoDeRecusa>();
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert: não revela o estado.
    esperarRecusa(resposta, 404, 'nao_encontrado');
    expect(resposta.json()).toEqual({ ...inexistente, codigoDaRequisicao: expect.any(String) });
    await esperarSemEfeito(cenario);
  });

  test.for([ID_INEXISTENTE, 'nao-e-um-id'])('CA-86 o anúncio %s não existe: 404', async (id, { skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, interessado } = await cenarioDeContato();
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    esperarRecusa(resposta, 404, 'nao_encontrado');
    await esperarSemEfeito(cenario);
  });

  test('CA-86 com o encerramento na frente, o pedido recebe 404 e nada é gravado', async ({ skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    // Act
    const [encerramento, pedido] = await emFila(
      cenario,
      id,
      () => encerrar(dono.aparelho, id, 'outro'),
      () => pedirContato(interessado.aparelho, id),
    );
    // Assert
    esperarSucesso(encerramento);
    esperarRecusa(pedido, 404, 'nao_encontrado');
    await esperarSemEfeito(cenario);
  });

  test('CA-86 com o pedido na frente, ele entra inteiro antes do encerramento', async ({ skip }) => {
    skip('pendente: CA-86');
    // Arrange
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    // Act
    const [pedido, encerramento] = await emFila(
      cenario,
      id,
      () => pedirContato(interessado.aparelho, id),
      () => encerrar(dono.aparelho, id, 'outro'),
    );
    // Assert
    esperarContato(pedido);
    esperarSucesso(encerramento);
    expect(await lerPedidos()).toHaveLength(1);
    expect(await registrosDePedido(cenario)).toHaveLength(1);
  });
});

describe('CA-88 um contato já liberado é revisto sem gastar o limite', () => {
  test('CA-88 rever com o limite atingido devolve o contato, sem pedido nem registro novos', async ({ skip }) => {
    skip('pendente: CA-88');
    // Arrange: um pedido pela API e mais quatro, para chegar aos 5 em 24 horas.
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    esperarContato(await pedirContato(interessado.aparelho, id));
    const agora = new Date().toISOString();
    await pedidosAnteriores(cenario, interessado.conta.id, dono.conta.id, [agora, agora, agora, agora]);
    const antes = await lerPedidos();
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    esperarContato(resposta);
    expect(await lerPedidos()).toEqual(antes);
    expect(await registrosDePedido(cenario)).toHaveLength(1);
  });

  test('CA-88 quem volta recebe o contato atual, mesmo trocado depois do pedido', async ({ skip }) => {
    skip('pendente: CA-88');
    // Arrange
    const { interessado, id } = await cenarioDeContato();
    esperarContato(await pedirContato(interessado.aparelho, id));
    await trocarContato(id, OUTRO_CONTATO);
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    esperarContato(resposta, OUTRO_CONTATO);
  });

  test.for(ESTADOS_NAO_ATIVOS)('CA-88 com o anúncio %s, quem já tinha o contato recebe 404', async (estado, { skip }) => {
    skip('pendente: CA-88');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    esperarContato(await pedirContato(interessado.aparelho, id));
    await cenario.mudarEstado(id, estado);
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    const jaPediu = await saberSeJaPediu(interessado.aparelho, id);
    // Assert
    esperarRecusa(resposta, 404, 'nao_encontrado');
    esperarRecusa(jaPediu, 404, 'nao_encontrado');
  });

  test('CA-88 "saber se já pediu" diz não antes, sim depois e não para outra conta, sem o contato', async ({ skip }) => {
    skip('pendente: CA-88');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    const outro = await usuarioComAceite(cenario);
    // Act
    const antes = await saberSeJaPediu(interessado.aparelho, id);
    esperarContato(await pedirContato(interessado.aparelho, id));
    const depois = await saberSeJaPediu(interessado.aparelho, id);
    const deOutro = await saberSeJaPediu(outro.aparelho, id);
    // Assert
    for (const [resposta, jaPediu] of [[antes, false], [depois, true], [deOutro, false]] as const) {
      expect(resposta.status).toBe(200);
      expect(resposta.json()).toEqual({ [CAMPO_JA_PEDIU]: jaPediu });
    }
  });

  test.for([
    { caso: 'sem sessão', status: 401, codigo: 'sem_sessao', de: async (c: CenarioDePublicacao) => c.aparelho() },
    {
      caso: 'sem o aceite',
      status: 403,
      codigo: 'falta_aceite',
      de: async (c: CenarioDePublicacao): Promise<Aparelho> => (await usuarioSemAceite(c)).aparelho,
    },
  ])('CA-88 "saber se já pediu" $caso responde $status', async ({ status, codigo, de }, { skip }) => {
    skip('pendente: CA-88');
    // Arrange
    const { cenario, id } = await cenarioDeContato();
    const aparelho = await de(cenario);
    // Act
    const resposta = await saberSeJaPediu(aparelho, id);
    // Assert
    esperarRecusa(resposta, status, codigo);
  });

  test('CA-88 "saber se já pediu" com o banco fora do ar responde 503', async ({ skip }) => {
    skip('pendente: CA-88');
    // Arrange
    const { cenario, interessado, id } = await cenarioDeContato();
    await cenario.derrubarBanco();
    // Act
    let status: number;
    try {
      status = (await saberSeJaPediu(interessado.aparelho, id)).status;
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toBe(503);
  });
});

describe('CA-93 a versão nova dos termos pede outro aceite', () => {
  test('CA-93 quem só aceitou a versão anterior recebe 403 nas quatro operações, até aceitar a nova', async ({ skip }) => {
    skip('pendente: CA-93');
    // Arrange
    const { cenario, id } = await cenarioDeContato();
    const atual = await cenario.versaoAtualDosTermos();
    expect(atual).not.toBe(VERSAO_ANTERIOR_DOS_TERMOS);
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    await cenario.gravarAceite(conta.id, VERSAO_ANTERIOR_DOS_TERMOS);
    const proprio = await anuncioComContato(cenario, conta.id);
    // Act
    const recusadas = [
      await pedirContato(aparelho, id),
      await saberSeJaPediu(aparelho, id),
      await pedirQuemPediu(aparelho, proprio),
      await pedirContagem(aparelho, [proprio]),
    ];
    // Assert
    for (const resposta of recusadas) esperarRecusa(resposta, 403, 'falta_aceite');
    await esperarSemEfeito(cenario);
    esperarSucesso(await aparelho.aceitarOsTermos(atual));
    expect((await pedirContato(aparelho, id)).status).toBe(200);
  });
});
