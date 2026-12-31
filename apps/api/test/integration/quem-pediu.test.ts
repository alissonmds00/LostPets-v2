// "Quem pediu o contato" (CA-91) e a contagem de pedidos (CA-92).
// Para ativar um teste, confira os nomes em `suporte/contato.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { ESTADOS_NAO_ATIVOS, type Resposta } from '../suporte/ambiente.js';
import {
  anuncioComContato,
  CAMPO_DAS_QUANTIDADES,
  cenarioDeContato,
  esperarRecusa,
  gravarContas,
  gravarPedido,
  haDias,
  instanteAtras,
  pedirContagem,
  pedirContato,
  pedirQuemPediu,
  quemPediu,
  renomearConta,
  type PaginaDePedidos,
} from '../suporte/contato.js';
import { montarCursor } from '../suporte/contrato.js';
import { gravarEncerrado } from '../suporte/encerramento.js';
import { MINUTO, usuarioComAceite, usuarioSemAceite, type Aparelho } from '../suporte/identidade.js';
import type { CenarioDePublicacao } from '../suporte/publicacao.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';

/** "Nome00", "Nome01"...: um primeiro nome diferente por conta, para reconhecer cada item. */
const nomes = (quantos: number) => Array.from({ length: quantos }, (_, i) => `Nome${String(i).padStart(2, '0')}`);
const primeirosNomes = (itens: PaginaDePedidos['itens']) =>
  itens.map((item) => ('primeiroNome' in item ? item.primeiroNome : undefined));

/** Um pedido de cada conta nova, o primeiro nome da lista o mais recente. */
async function gravarPedidos(anuncioId: string, lista: string[], instante = (i: number) => instanteAtras((i + 1) * MINUTO)) {
  const contas = await gravarContas(lista);
  for (const [i, contaId] of contas.entries()) await gravarPedido(contaId, anuncioId, instante(i));
  return contas;
}

/** Segue o cursor até o fim, com um teto para não entrar em laço. */
async function percorrer(aparelho: Aparelho, id: string, primeira?: PaginaDePedidos): Promise<PaginaDePedidos[]> {
  const partes = [primeira ?? (await quemPediu(aparelho, id))];
  for (let cursor = partes[0]!.proximoCursor; cursor && partes.length < 100; cursor = partes.at(-1)!.proximoCursor) {
    partes.push(await quemPediu(aparelho, id, { cursor }));
  }
  return partes;
}

describe('CA-91 o anunciante vê quem pediu o contato', () => {
  test.for(['ativo', ...ESTADOS_NAO_ATIVOS] as const)('CA-91 com o anúncio %s, a lista abre', async (estado, { skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { cenario, dono } = await cenarioDeContato();
    const id =
      estado === 'encerrado'
        ? await gravarEncerrado(cenario, dono.conta.id)
        : await anuncioComContato(cenario, dono.conta.id, { estado });
    await gravarPedidos(id, ['Ana']);
    // Act
    const pagina = await quemPediu(dono.aparelho, id);
    // Assert
    expect(primeirosNomes(pagina.itens)).toEqual(['Ana']);
  });

  test('CA-91 primeiro nome e momento, do mais recente ao mais antigo, sem e-mail, sobrenome nem identificador', async ({
    skip,
  }) => {
    skip('pendente: CA-91');
    // Arrange: um pela API e um gravado, de antes.
    const { dono, interessado, id } = await cenarioDeContato();
    const antes = haDias(3);
    const [antiga] = await gravarPedidos(id, ['Ana Paula de Souza'], () => antes);
    expect((await pedirContato(interessado.aparelho, id)).status).toBe(200);
    // Act
    const resposta = await pedirQuemPediu(dono.aparelho, id);
    // Assert: chaves exatas.
    expect(resposta.status).toBe(200);
    expect(resposta.json()).toEqual({
      itens: [
        { primeiroNome: 'Quitéria', pedidoEm: expect.stringMatching(/Z$/) },
        { primeiroNome: 'Ana', pedidoEm: antes },
      ],
    });
    for (const trecho of ['Passarinho', 'Paula', 'Souza', '@', interessado.conta.id, antiga!]) {
      expect(resposta.texto).not.toContain(trecho);
    }
  });

  test('CA-91 o nome mostrado é o atual da conta', async ({ skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { dono, id } = await cenarioDeContato();
    const [contaId] = await gravarPedidos(id, ['Ana']);
    await renomearConta(contaId!, 'Beatriz Lima');
    // Act
    const { itens } = await quemPediu(dono.aparelho, id);
    // Assert
    expect(primeirosNomes(itens)).toEqual(['Beatriz']);
  });

  test('CA-91 a conta apagada é indicada como excluída, sem nome', async ({ skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { cenario, dono, id } = await cenarioDeContato();
    const momento = haDias(1);
    const [contaId] = await gravarPedidos(id, ['Excluida Sobrenome'], () => momento);
    await cenario.apagarConta(contaId!);
    // Act
    const resposta = await pedirQuemPediu(dono.aparelho, id);
    // Assert
    expect(resposta.status).toBe(200);
    expect(resposta.json()).toEqual({ itens: [{ contaExcluida: true, pedidoEm: momento }] });
  });

  test('CA-91 sem pedidos, a lista é vazia e sem cursor', async ({ skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { dono, id } = await cenarioDeContato();
    // Act
    const pagina = await quemPediu(dono.aparelho, id);
    // Assert
    expect(pagina).toEqual({ itens: [] });
  });

  test('CA-91 45 pedidos, com vários no mesmo instante, vêm em 20, 20 e 5 sem repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-91');
    // Arrange: empates atravessando as duas fronteiras de parte (posições 18-23 e 38-41).
    const { dono, id } = await cenarioDeContato();
    const lista = nomes(45);
    const base = Date.now();
    const minuto = (i: number) => (i >= 18 && i <= 23 ? 18 : i >= 38 && i <= 41 ? 38 : i);
    await gravarPedidos(id, lista, (i) => new Date(base - (minuto(i) + 1) * MINUTO).toISOString());
    // Act
    const partes = await percorrer(dono.aparelho, id);
    // Assert: dentro do empate, a ordem não é fixada.
    const itens = partes.flatMap((parte) => parte.itens);
    expect(partes.map((parte) => parte.itens.length)).toEqual([20, 20, 5]);
    expect(primeirosNomes(itens).sort()).toEqual(lista);
    const momentos = itens.map(({ pedidoEm }) => Date.parse(pedidoEm));
    expect(momentos).toEqual([...momentos].sort((a, b) => b - a));
    expect(partes.at(-1)).not.toHaveProperty('proximoCursor');
  });

  test('CA-91 um pedido novo entre duas partes não faz repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { dono, interessado, id } = await cenarioDeContato();
    const lista = nomes(25);
    await gravarPedidos(id, lista);
    const primeira = await quemPediu(dono.aparelho, id);
    // Act
    expect((await pedirContato(interessado.aparelho, id)).status).toBe(200);
    const partes = await percorrer(dono.aparelho, id, primeira);
    // Assert
    expect(primeirosNomes(partes.flatMap((parte) => parte.itens))).toEqual(lista);
    expect(primeirosNomes((await quemPediu(dono.aparelho, id)).itens)[0]).toBe('Quitéria');
  });

  test.for([
    { nome: 'quantidade 0', pedido: { limite: 0 } },
    { nome: 'quantidade 51', pedido: { limite: 51 } },
    { nome: 'quantidade em texto', pedido: { limite: 'muitos' } },
    { nome: 'cursor de outro formato', pedido: { cursor: 'abc' } },
    { nome: 'cursor com lixo', pedido: { cursor: `${montarCursor(haDias(0), 'nao-e-um-id')}!!` } },
  ])('CA-91 $nome é recusado com 400', async ({ pedido }, { skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { dono, id } = await cenarioDeContato();
    // Act
    const resposta = await pedirQuemPediu(dono.aparelho, id, pedido);
    // Assert
    esperarRecusa(resposta, 400, 'requisicao_invalida');
  });

  test.for([
    { caso: 'outra conta', administrador: false, semDono: false },
    { caso: 'administrador', administrador: true, semDono: false },
    { caso: 'outra conta, em anúncio sem dono', administrador: false, semDono: true },
    { caso: 'administrador, em anúncio sem dono', administrador: true, semDono: true },
  ])('CA-91 $caso recebe 403, sem nenhum nome', async ({ administrador, semDono }, { skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { cenario, dono, interessado, id } = await cenarioDeContato();
    await gravarPedidos(id, ['Sigilosa']);
    if (semDono) {
      await cenario.mudarEstado(id, 'encerrado');
      await cenario.apagarConta(dono.conta.id);
    }
    if (administrador) await cenario.concederPapelDeAdministrador(interessado.conta.id);
    // Act
    const resposta = await pedirQuemPediu(interessado.aparelho, id);
    // Assert
    esperarRecusa(resposta, 403, 'anuncio_de_outra_conta');
    expect(resposta.texto).not.toContain('Sigilosa');
  });

  test.for([ID_INEXISTENTE, 'nao-e-um-id'])('CA-91 o anúncio %s não existe: 404', async (id, { skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { dono } = await cenarioDeContato();
    // Act
    const resposta = await pedirQuemPediu(dono.aparelho, id);
    // Assert
    esperarRecusa(resposta, 404, 'nao_encontrado');
  });

  test.for([
    { caso: 'sem sessão', status: 401, codigo: 'sem_sessao', de: async (c: CenarioDePublicacao) => c.aparelho() },
    {
      caso: 'sem o aceite',
      status: 403,
      codigo: 'falta_aceite',
      de: async (c: CenarioDePublicacao): Promise<Aparelho> => (await usuarioSemAceite(c)).aparelho,
    },
  ])('CA-91 $caso responde $status', async ({ status, codigo, de }, { skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { cenario, id } = await cenarioDeContato();
    const aparelho = await de(cenario);
    // Act
    const resposta = await pedirQuemPediu(aparelho, id);
    // Assert
    esperarRecusa(resposta, status, codigo);
  });

  test('CA-91 com o banco fora do ar, responde 503', async ({ skip }) => {
    skip('pendente: CA-91');
    // Arrange
    const { cenario, dono, id } = await cenarioDeContato();
    await cenario.derrubarBanco();
    // Act
    let status: number;
    try {
      status = (await pedirQuemPediu(dono.aparelho, id)).status;
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toBe(503);
  });
});

function esperarQuantidades(resposta: Resposta, quantidades: Record<string, number>) {
  expect(resposta.status).toBe(200);
  expect(resposta.json()).toEqual({ [CAMPO_DAS_QUANTIDADES]: quantidades });
}

describe('CA-92 o anunciante vê quantos pedidos cada anúncio teve', () => {
  test('CA-92 zero, um e vários, com a conta apagada contando', async ({ skip }) => {
    skip('pendente: CA-92');
    // Arrange
    const { cenario, dono, id } = await cenarioDeContato();
    const um = await anuncioComContato(cenario, dono.conta.id, { estado: 'expirado' });
    const nenhum = await anuncioComContato(cenario, dono.conta.id);
    const [apagada] = await gravarPedidos(id, ['Ana', 'Bruno', 'Carla']);
    await gravarPedidos(um, ['Davi']);
    await cenario.apagarConta(apagada!);
    // Act
    const resposta = await pedirContagem(dono.aparelho, [id, um, nenhum]);
    // Assert
    esperarQuantidades(resposta, { [id]: 3, [um]: 1, [nenhum]: 0 });
  });

  test('CA-92 anúncio de outra conta, sem dono ou inexistente fica fora da resposta, inclusive para administrador', async ({
    skip,
  }) => {
    skip('pendente: CA-92');
    // Arrange
    const { cenario, dono, id } = await cenarioDeContato();
    const outro = await usuarioComAceite(cenario);
    await cenario.concederPapelDeAdministrador(outro.conta.id);
    const dele = await anuncioComContato(cenario, outro.conta.id);
    const exDono = await usuarioComAceite(cenario);
    const semDono = await gravarEncerrado(cenario, exDono.conta.id);
    await cenario.apagarConta(exDono.conta.id);
    await gravarPedidos(id, ['Ana']);
    // Act
    const doDono = await pedirContagem(dono.aparelho, [id, dele, semDono, ID_INEXISTENTE]);
    const doAdministrador = await pedirContagem(outro.aparelho, [id, dele]);
    // Assert
    esperarQuantidades(doDono, { [id]: 1 });
    esperarQuantidades(doAdministrador, { [dele]: 0 });
  });

  test('CA-92 aceita 50 anúncios de uma vez', async ({ skip }) => {
    skip('pendente: CA-92');
    // Arrange
    const { dono, id } = await cenarioDeContato();
    const inexistentes = Array.from({ length: 49 }, (_, i) => `01900000-0000-7000-8000-${String(i + 1).padStart(12, '0')}`);
    // Act
    const resposta = await pedirContagem(dono.aparelho, [id, ...inexistentes]);
    // Assert
    esperarQuantidades(resposta, { [id]: 0 });
  });

  test.for([
    { caso: 'nenhum id', ids: [] },
    { caso: 'um id malformado', ids: ['nao-e-um-id'] },
    { caso: '51 ids', ids: Array.from({ length: 51 }, () => ID_INEXISTENTE) },
  ])('CA-92 com $caso, responde 400', async ({ ids }, { skip }) => {
    skip('pendente: CA-92');
    // Arrange
    const { dono } = await cenarioDeContato();
    // Act
    const resposta = await pedirContagem(dono.aparelho, ids);
    // Assert
    esperarRecusa(resposta, 400, 'requisicao_invalida');
  });

  test.for([
    { caso: 'sem sessão', status: 401, codigo: 'sem_sessao', de: async (c: CenarioDePublicacao) => c.aparelho() },
    {
      caso: 'sem o aceite',
      status: 403,
      codigo: 'falta_aceite',
      de: async (c: CenarioDePublicacao): Promise<Aparelho> => (await usuarioSemAceite(c)).aparelho,
    },
  ])('CA-92 $caso responde $status', async ({ status, codigo, de }, { skip }) => {
    skip('pendente: CA-92');
    // Arrange
    const { cenario, id } = await cenarioDeContato();
    const aparelho = await de(cenario);
    // Act
    const resposta = await pedirContagem(aparelho, [id]);
    // Assert
    esperarRecusa(resposta, status, codigo);
  });

  test('CA-92 com o banco fora do ar, responde 503', async ({ skip }) => {
    skip('pendente: CA-92');
    // Arrange
    const { cenario, dono, id } = await cenarioDeContato();
    await cenario.derrubarBanco();
    // Act
    let status: number;
    try {
      status = (await pedirContagem(dono.aparelho, [id])).status;
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toBe(503);
  });
});
