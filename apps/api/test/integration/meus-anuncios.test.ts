// "Meus anúncios", a lista dos próprios: CA-75, CA-76, CA-77 e a parte do CA-81 que vale para ela.
// Para ativar um teste, confira os nomes em `suporte/encerramento.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import {
  CONTATO_SENTINELA,
  novoAnuncio,
  publicadoHa,
  TRECHOS_PROIBIDOS,
  type Estado,
  type NovoAnuncio,
} from '../suporte/ambiente.js';
import { montarCursor } from '../suporte/contrato.js';
import {
  encerrar,
  esperarEncerrado,
  gravarEncerrado,
  idsDe,
  listarProprios,
  pedirProprios,
  type PaginaDosProprios,
} from '../suporte/encerramento.js';
import { usuarioComAceite, usuarioSemAceite, type Aparelho } from '../suporte/identidade.js';
import { cenarioDePublicacao, publicar, type CenarioDePublicacao, type CorpoDeRecusa } from '../suporte/publicacao.js';

/** Grava um anúncio da conta em cada minuto e devolve os ids na ordem esperada: publicação desc e, no empate, id desc. */
async function gravar(cenario: CenarioDePublicacao, contaId: string, minutos: number[]): Promise<string[]> {
  const gravados: { id: string; minuto: number }[] = [];
  for (const minuto of minutos) {
    gravados.push({ id: await cenario.inserirAnuncioDe(contaId, { publicadoEm: publicadoHa(minuto) }), minuto });
  }
  return gravados.sort((a, b) => a.minuto - b.minuto || b.id.localeCompare(a.id)).map(({ id }) => id);
}

/** Segue o cursor até o fim, com um teto para não entrar em laço. */
async function percorrer(aparelho: Aparelho, primeira?: PaginaDosProprios): Promise<PaginaDosProprios[]> {
  const partes = [primeira ?? (await listarProprios(aparelho))];
  for (let cursor = partes[0]!.proximoCursor; cursor && partes.length < 100; cursor = partes.at(-1)!.proximoCursor) {
    partes.push(await listarProprios(aparelho, { cursor }));
  }
  return partes;
}

/** Um anúncio em cada estado, do mais novo (minuto 1) ao mais antigo. */
async function umDeCadaEstado(cenario: CenarioDePublicacao, contaId: string) {
  const em = (estado: Estado, minuto: number, parcial: Partial<NovoAnuncio> = {}) =>
    cenario.inserirAnuncioDe(contaId, { ...parcial, estado, publicadoEm: publicadoHa(minuto) });
  return {
    ativo: await em('ativo', 1, {
      tipo: 'encontrado',
      titulo: 'Cadela mansa na praça',
      cidade: 'Feira de Santana',
      fotos: [
        { ordem: 2, chave: 'testes/segunda.jpg' },
        { ordem: 1, chave: 'testes/primeira.jpg' },
      ],
    }),
    emAnalise: await em('em_analise', 2),
    encerrado: await gravarEncerrado(cenario, contaId, {
      desfecho: 'reencontrado',
      encerradoEm: '2026-02-01T02:30:00.000Z',
      publicadoEm: publicadoHa(3),
    }),
    expirado: await em('expirado', 4),
    suspenso: await em('suspenso', 5),
  };
}

describe('CA-75 o anunciante vê os seus anúncios, e só eles', () => {
  test('CA-75 em qualquer estado, do mais recente ao mais antigo, sem contato nem coordenada', async ({ skip }) => {
    skip('pendente: CA-75');
    // Arrange: além dos cinco, um de outra conta, um sem dono e um dos exemplos, todos mais novos.
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const meus = await umDeCadaEstado(cenario, conta.id);
    await cenario.inserirContato(meus.ativo, CONTATO_SENTINELA);
    const outro = await usuarioComAceite(cenario);
    await cenario.inserirAnuncioDe(outro.conta.id, { publicadoEm: publicadoHa(0) });
    const exDono = await usuarioComAceite(cenario);
    await gravarEncerrado(cenario, exDono.conta.id, { publicadoEm: publicadoHa(0) });
    await cenario.apagarConta(exDono.conta.id);
    await cenario.inserirAnuncio(novoAnuncio());
    // Act
    const resposta = await pedirProprios(aparelho);
    // Assert
    expect(resposta.status).toBe(200);
    const pagina = resposta.json<PaginaDosProprios>();
    expect(idsDe(pagina)).toEqual([meus.ativo, meus.emAnalise, meus.encerrado, meus.expirado, meus.suspenso]);
    expect(pagina).not.toHaveProperty('proximoCursor');
    for (const trecho of TRECHOS_PROIBIDOS) expect(resposta.texto).not.toContain(trecho);
    expect(resposta.texto).not.toMatch(/"(latitude|longitude|localizacao\w*|coordenada\w*|contato|whatsapp)"\s*:/i);
  });

  test('CA-75 o administrador também vê só os dele', async ({ skip }) => {
    skip('pendente: CA-75');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const dono = await usuarioComAceite(cenario);
    await cenario.inserirAnuncioDe(dono.conta.id);
    const administrador = await usuarioComAceite(cenario);
    await cenario.concederPapelDeAdministrador(administrador.conta.id);
    const meu = await cenario.inserirAnuncioDe(administrador.conta.id);
    // Act
    const pagina = await listarProprios(administrador.aparelho);
    // Assert
    expect(idsDe(pagina)).toEqual([meu]);
  });

  test('CA-75 45 anúncios, com publicações no mesmo instante, vêm em 20, 20 e 5 sem repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-75');
    // Arrange: empates atravessando as duas fronteiras de parte (posições 18-23 e 38-41).
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const minuto = (i: number) => (i >= 18 && i <= 23 ? 18 : i >= 38 && i <= 41 ? 38 : i);
    const esperados = await gravar(cenario, conta.id, Array.from({ length: 45 }, (_, i) => minuto(i)));
    // Act
    const partes = await percorrer(aparelho);
    // Assert
    expect(partes.map((parte) => parte.itens.length)).toEqual([20, 20, 5]);
    expect(partes.flatMap(idsDe)).toEqual(esperados);
    expect(partes.at(-1)).not.toHaveProperty('proximoCursor');
  });

  test('CA-75 publicar e encerrar entre duas partes não faz repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-75');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const esperados = await gravar(cenario, conta.id, Array.from({ length: 25 }, (_, i) => i + 10));
    const primeira = await listarProprios(aparelho);
    // Act: entra um no alto, e o último visto e o primeiro por ver saem do ar, continuando na lista.
    const novo = await publicar(aparelho);
    for (const id of [esperados[19]!, esperados[20]!]) esperarEncerrado(await encerrar(aparelho, id, 'outro'), 'outro');
    const partes = await percorrer(aparelho, primeira);
    // Assert
    expect(partes.flatMap(idsDe)).toEqual(esperados);
    expect(partes[1]!.itens[0]).toMatchObject({ id: esperados[20], estado: 'encerrado' });
    expect(idsDe(await listarProprios(aparelho))[0]).toBe(novo);
  });

  test.for([
    { nome: 'quantidade 0', pedido: { limite: 0 } },
    { nome: 'quantidade 51', pedido: { limite: 51 } },
    { nome: 'quantidade em texto', pedido: { limite: 'muitos' } },
    { nome: 'cursor de outro formato', pedido: { cursor: 'abc' } },
    { nome: 'cursor com lixo', pedido: { cursor: `${montarCursor(publicadoHa(0), 'nao-e-um-id')}!!` } },
  ])('CA-75 $nome é recusado com 400', async ({ pedido }, { skip }) => {
    skip('pendente: CA-75');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await pedirProprios(aparelho, pedido);
    // Assert
    expect(resposta.status).toBe(400);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('requisicao_invalida');
  });

  test('CA-75 com o banco fora do ar, a lista responde 503', async ({ skip }) => {
    skip('pendente: CA-75');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    await cenario.derrubarBanco();
    // Act
    let status: number;
    try {
      status = (await pedirProprios(aparelho)).status;
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toBe(503);
  });
});

describe('CA-76 cada item traz o que a tela mostra e o que o estado permite', () => {
  test('CA-76 campos, foto principal, ações da tabela e desfecho com data só no Encerrado', async ({ skip }) => {
    skip('pendente: CA-76');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const meus = await umDeCadaEstado(cenario, conta.id);
    // Act
    const { itens } = await listarProprios(aparelho);
    // Assert: chaves exatas, para nada a mais sair e desfecho e data não aparecerem fora do Encerrado.
    expect(itens[0]).toEqual({
      id: meus.ativo,
      tipo: 'encontrado',
      titulo: 'Cadela mansa na praça',
      especie: 'cachorro',
      fotoPrincipal: expect.stringMatching(/^https?:\/\/.*testes\/primeira\.jpg$/),
      cidade: 'Feira de Santana',
      uf: 'BA',
      publicadoEm: publicadoHa(1),
      estado: 'ativo',
      podeEditar: true,
      podeEncerrar: true,
    });
    expect(itens.map(({ estado, podeEditar, podeEncerrar }) => ({ estado, podeEditar, podeEncerrar }))).toEqual([
      { estado: 'ativo', podeEditar: true, podeEncerrar: true },
      { estado: 'em_analise', podeEditar: true, podeEncerrar: true },
      { estado: 'encerrado', podeEditar: false, podeEncerrar: false },
      { estado: 'expirado', podeEditar: false, podeEncerrar: false },
      { estado: 'suspenso', podeEditar: false, podeEncerrar: false },
    ]);
    expect(itens[2]).toMatchObject({ desfecho: 'reencontrado', encerradoEm: '2026-02-01T02:30:00.000Z' });
    for (const item of itens.filter(({ estado }) => estado !== 'encerrado')) {
      expect(item).not.toHaveProperty('desfecho');
      expect(item).not.toHaveProperty('encerradoEm');
    }
  });
});

describe('CA-77 quem nunca publicou', () => {
  test('CA-77 recebe lista vazia, sem cursor, mesmo com anúncios de outras contas', async ({ skip }) => {
    skip('pendente: CA-77');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const outro = await usuarioComAceite(cenario);
    await cenario.inserirAnuncioDe(outro.conta.id);
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const pagina = await listarProprios(aparelho);
    // Assert
    expect(pagina).toEqual({ itens: [] });
  });
});

describe('CA-81 "Meus anúncios" exige sessão e o aceite atual', () => {
  test('CA-81 sem sessão responde 401', async ({ skip }) => {
    skip('pendente: CA-81');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const resposta = await pedirProprios(cenario.aparelho());
    // Assert
    expect(resposta.status).toBe(401);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('sem_sessao');
  });

  test.for([
    { caso: 'sem nenhum aceite', antigo: false },
    { caso: 'com o aceite de uma versão anterior', antigo: true },
  ])('CA-81 $caso responde 403', async ({ antigo }, { skip }) => {
    skip('pendente: CA-81');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = antigo ? await usuarioComAceite(cenario) : await usuarioSemAceite(cenario);
    if (antigo) await cenario.publicarNovaVersaoDosTermos();
    // Act
    const resposta = await pedirProprios(aparelho);
    // Assert
    expect(resposta.status).toBe(403);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('falta_aceite');
  });
});
