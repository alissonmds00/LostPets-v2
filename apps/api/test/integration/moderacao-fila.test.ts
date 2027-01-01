// A fila do administrador (CA-101) e quem pode vê-la e decidir (CA-104).
// Para ativar um teste, o harness de `suporte/moderacao.ts` precisa estar implementado; confira os nomes em
// `suporte/nomes-da-moderacao.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { montarCursor } from '../suporte/contrato.js';
import { esperarSucesso, MINUTO, usuarioComAceite, usuarioSemAceite, type Aparelho } from '../suporte/identidade.js';
import {
  administrador,
  ATRASADO,
  cenarioDeModeracao,
  COMUM,
  esperarRecusa,
  foto,
  gravarEmAnalise,
  gravarEntrada,
  lerFila,
  lerSituacao,
  liberar,
  MOTIVO,
  pedirFila,
  multiplicar,
  pedirQuantidade,
  retirarPapel,
  semCobrir,
  suspender,
  worker,
  type PaginaDaFila,
} from '../suporte/moderacao.js';
import { anunciosDe, edicaoDe, publicar, novoEnvio } from '../suporte/publicacao.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';

async function preparar() {
  const base = await cenarioDeModeracao();
  const admin = await administrador(base.cenario);
  /** Um anúncio Em análise do anunciante, com o contato que a edição pede. */
  const emAnalise = async (...argumentos: [Parameters<typeof gravarEmAnalise>[2], number?]) => {
    const gravado = await gravarEmAnalise(base.cenario, base.dono.conta.id, ...argumentos);
    await base.cenario.inserirContato(gravado.id, { nome: 'Zuleica Sentinela', whatsapp: '+5571987650123' });
    return gravado;
  };
  return { ...base, admin, emAnalise };
}

const idsDaFila = (pagina: PaginaDaFila) => pagina.itens.map((item) => item.id);

async function quantidade(aparelho: Aparelho): Promise<number> {
  const resposta = await pedirQuantidade(aparelho);
  expect(resposta.status).toBe(200);
  return resposta.json<{ quantidade: number }>().quantidade;
}

describe('CA-101 a fila traz o que precisa do administrador', () => {
  test('CA-101 retida entra na hora; sem resultado, entra aos 10 minutos e não aos 9', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin, emAnalise } = await preparar();
    const retida = await emAnalise(['retida']);
    await emAnalise(['pendente'], 9 * MINUTO);
    const atrasada = await emAnalise(['pendente'], 10 * MINUTO);
    // Act
    const pagina = await lerFila(admin.aparelho);
    // Assert: do que espera há mais tempo para o mais recente.
    expect(pagina.itens.map(({ id, motivo }) => ({ id, motivo }))).toEqual([
      { id: atrasada.id, motivo: MOTIVO.atrasada },
      { id: retida.id, motivo: MOTIVO.retida },
    ]);
    expect(pagina.proximoCursor).toBeUndefined();
    expect(await quantidade(admin.aparelho)).toBe(2);
  });

  test('CA-101 retida e pendente no mesmo anúncio: um item, com o motivo de retida', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin, emAnalise } = await preparar();
    const { id } = await emAnalise(['pendente', 'retida'], ATRASADO);
    // Act
    const pagina = await lerFila(admin.aparelho);
    // Assert
    expect(pagina.itens.map((item) => ({ id: item.id, motivo: item.motivo }))).toEqual([{ id, motivo: MOTIVO.retida }]);
    expect(await quantidade(admin.aparelho)).toBe(1);
  });

  test('CA-101 o item traz o anúncio e as fotos com o resultado, sem contato, coordenada nem conta', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin, dono, emAnalise } = await preparar();
    const { id, fotos } = await emAnalise(['coberta', 'retida']);
    // Act
    const resposta = await pedirFila(admin.aparelho);
    // Assert
    const [item] = resposta.json<PaginaDaFila>().itens;
    expect(item).toMatchObject({
      id,
      tipo: 'perdido',
      titulo: expect.any(String),
      descricao: expect.any(String),
      bairro: 'Centro',
      cidade: 'Salvador',
      uf: 'BA',
      motivo: MOTIVO.retida,
      emAnaliseDesde: expect.stringMatching(/Z$/),
      fotos: [
        { id: fotos[0], url: expect.stringMatching(/^https?:\/\//), verificacao: 'coberta' },
        { id: fotos[1], url: expect.stringMatching(/^https?:\/\//), verificacao: 'retida' },
      ],
    });
    const proibidos = ['Zuleica', '987650123', '-12.97', '-38.51', dono.conta.id, dono.conta.email, dono.perfil.nome];
    for (const trecho of proibidos) expect(resposta.texto).not.toContain(trecho);
  });

  test('CA-101 a edição com foto nova em anúncio já Em análise não reinicia a contagem', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin, dono, emAnalise } = await preparar();
    const { id } = await emAnalise(['pendente'], ATRASADO);
    const { desde } = await lerSituacao(id);
    await worker.parar();
    const edicao = await edicaoDe(dono.aparelho, id);
    // Act
    esperarSucesso(
      await anunciosDe(dono.aparelho).editar(id, { ...edicao, fotos: [...edicao.fotos, await foto(COMUM.primeira)] }),
    );
    // Assert
    expect((await lerSituacao(id)).desde).toEqual(desde);
    expect(idsDaFila(await lerFila(admin.aparelho))).toEqual([id]);
  });

  test('CA-101 a foto nova em anúncio Ativo conta os 10 minutos da edição', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange: publicado há muito tempo e no ar.
    const { cenario, admin, dono } = await preparar();
    const id = await publicar(dono.aparelho, await novoEnvio({}, { fotos: [await foto(COMUM.primeira)] }));
    await expect.poll(async () => (await lerSituacao(id)).estado).toBe('ativo');
    await gravarEntrada(id, new Date(Date.now() - 60 * MINUTO).toISOString());
    await worker.parar();
    const edicao = await edicaoDe(dono.aparelho, id);
    const antes = Date.now();
    // Act
    esperarSucesso(
      await anunciosDe(dono.aparelho).editar(id, { ...edicao, fotos: [...edicao.fotos, await foto(COMUM.segunda)] }),
    );
    // Assert: com folga para o relógio do Docker.
    expect((await lerSituacao(id)).desde!.getTime()).toBeGreaterThan(antes - MINUTO);
    expect(idsDaFila(await lerFila(admin.aparelho))).toEqual([]);
    expect(await quantidade(admin.aparelho)).toBe(0);
    expect((await cenario.get(`/anuncios/${id}`)).status).toBe(404);
  });

  /** 45 retidos, do mais antigo ao mais novo, com empates atravessando as duas fronteiras de parte. */
  async function quarentaECinco(emAnalise: Awaited<ReturnType<typeof preparar>>['emAnalise']) {
    const base = Date.now() - 24 * 60 * MINUTO;
    const minuto = (i: number) => (i >= 18 && i <= 23 ? 18 : i >= 38 && i <= 41 ? 38 : i);
    const ids: string[] = [];
    for (let i = 0; i < 45; i++) {
      const { id } = await emAnalise(['retida']);
      await gravarEntrada(id, new Date(base + minuto(i) * MINUTO).toISOString());
      ids.push(id);
    }
    return ids;
  }

  async function percorrer(aparelho: Aparelho, primeira?: PaginaDaFila): Promise<PaginaDaFila[]> {
    const partes = [primeira ?? (await lerFila(aparelho))];
    for (let cursor = partes[0]!.proximoCursor; cursor && partes.length < 10; cursor = partes.at(-1)!.proximoCursor) {
      partes.push(await lerFila(aparelho, { cursor }));
    }
    return partes;
  }

  test('CA-101 45 itens, com vários no mesmo instante, vêm em 20, 20 e 5 sem repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin, emAnalise } = await preparar();
    const ids = await quarentaECinco(emAnalise);
    // Act
    const partes = await percorrer(admin.aparelho);
    // Assert: dentro do empate, a ordem não é fixada.
    expect(partes.map((parte) => parte.itens.length)).toEqual([20, 20, 5]);
    expect(partes.flatMap(idsDaFila).sort()).toEqual([...ids].sort());
    const desde = partes.flatMap((parte) => parte.itens.map((item) => Date.parse(item.emAnaliseDesde)));
    expect(desde).toEqual([...desde].sort((a, b) => a - b));
    expect(partes.at(-1)).not.toHaveProperty('proximoCursor');
    expect(await quantidade(admin.aparelho)).toBe(45);
  });

  test('CA-101 itens que saem entre duas partes não fazem repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { cenario, admin, emAnalise } = await preparar();
    await quarentaECinco(emAnalise);
    const primeira = await lerFila(admin.aparelho);
    const todos = (await percorrer(admin.aparelho, primeira)).flatMap(idsDaFila);
    // Act: o último visto e o primeiro por ver saem da fila.
    for (const id of [todos[19]!, todos[20]!]) await cenario.mudarEstado(id, 'ativo');
    const partes = await percorrer(admin.aparelho, primeira);
    // Assert
    expect(partes.flatMap(idsDaFila)).toEqual([...todos.slice(0, 20), ...todos.slice(21)]);
  });

  test('CA-101 sem pendências, a lista é vazia, sem cursor, e a quantidade é zero', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin } = await preparar();
    // Act
    const pagina = await lerFila(admin.aparelho);
    // Assert
    expect(pagina).toEqual({ itens: [] });
    expect(await quantidade(admin.aparelho)).toBe(0);
  });

  test.for([
    { nome: 'quantidade 0', pedido: { limite: 0 } },
    { nome: 'quantidade 51', pedido: { limite: 51 } },
    { nome: 'quantidade em texto', pedido: { limite: 'muitos' } },
    { nome: 'cursor de outro formato', pedido: { cursor: 'abc' } },
    { nome: 'cursor com lixo', pedido: { cursor: `${montarCursor(new Date(0).toISOString(), 'nao-e-um-id')}!!` } },
  ])('CA-101 $nome é recusado com 400', async ({ pedido }, { skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin } = await preparar();
    // Act
    const resposta = await pedirFila(admin.aparelho, pedido);
    // Assert
    esperarRecusa(resposta, 400, 'requisicao_invalida');
  });

  test('CA-101 RNF-35 com 10 mil anúncios, a fila responde em até 300 ms no p95', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { admin, emAnalise } = await preparar();
    const { id } = await emAnalise(['retida']);
    await multiplicar(id, 9_999);
    const duracoes: number[] = [];
    // Act
    for (let i = 0; i < 20; i++) {
      const inicio = performance.now();
      expect((await pedirFila(admin.aparelho)).status).toBe(200);
      duracoes.push(performance.now() - inicio);
    }
    // Assert: o segundo maior de 20.
    expect(duracoes.sort((a, b) => a - b)[18]).toBeLessThanOrEqual(300);
  }, 120_000);

  test('CA-101 com o banco fora do ar, listar e contar respondem 503', async ({ skip }) => {
    skip('pendente: CA-101');
    // Arrange
    const { cenario, admin } = await preparar();
    await cenario.derrubarBanco();
    // Act
    let status: number[];
    try {
      status = [(await pedirFila(admin.aparelho)).status, (await pedirQuantidade(admin.aparelho)).status];
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toEqual([503, 503]);
  });
});

/** As quatro operações, com uma entrada válida e uma que seria recusada com 400. */
const OPERACOES = [
  { nome: 'listar', pedir: (a: Aparelho, _id: string, _fotos: string[]) => pedirFila(a) },
  { nome: 'listar com entrada inválida', pedir: (a: Aparelho, _id: string, _fotos: string[]) => pedirFila(a, { limite: 0 }) },
  { nome: 'contar', pedir: (a: Aparelho, _id: string, _fotos: string[]) => pedirQuantidade(a) },
  { nome: 'liberar', pedir: (a: Aparelho, id: string, fotos: string[]) => liberar(a, id, semCobrir(fotos)) },
  { nome: 'liberar com entrada inválida', pedir: (a: Aparelho, id: string, _fotos: string[]) => liberar(a, id, 'x') },
  { nome: 'suspender', pedir: (a: Aparelho, id: string, fotos: string[]) => suspender(a, id, fotos) },
];
const DECISOES = OPERACOES.filter(({ nome }) => nome === 'liberar' || nome === 'suspender');

describe('CA-104 só o administrador vê a fila e decide', () => {
  test.for(OPERACOES.flatMap((o) => [false, true].map((comSessao) => ({ ...o, comSessao }))))(
    'CA-104 $nome (com sessão: $comSessao) por quem não é administrador responde 404, sem efeito',
    async ({ pedir, comSessao }, { skip }) => {
      skip('pendente: CA-104');
      // Arrange: um usuário comum, inclusive o próprio anunciante, ou ninguém.
      const { cenario, dono, emAnalise } = await preparar();
      const { id, fotos } = await emAnalise(['retida']);
      const antes = await cenario.despejarAnuncios();
      const aparelho = comSessao ? dono.aparelho : cenario.aparelho();
      // Act
      const resposta = await pedir(aparelho, id, fotos);
      // Assert: como um endereço que não existe.
      esperarRecusa(resposta, 404, 'nao_encontrado');
      expect(await cenario.despejarAnuncios()).toBe(antes);
    },
  );

  test.for(DECISOES)('CA-104 $nome vindo de outro site, sem ser administrador, responde 404', async ({ pedir }, { skip }) => {
    skip('pendente: CA-104');
    // Arrange: o papel é conferido antes de qualquer outra coisa.
    const { dono, emAnalise } = await preparar();
    const { id, fotos } = await emAnalise(['retida']);
    // Act
    const resposta = await pedir(dono.aparelho.copiar({ origem: 'https://outro.test' }), id, fotos);
    // Assert
    esperarRecusa(resposta, 404, 'nao_encontrado');
  });

  test.for(DECISOES.flatMap((o) => ['nao-e-um-id', ID_INEXISTENTE].map((id) => ({ ...o, id }))))(
    'CA-104 $nome o anúncio $id responde 404',
    async ({ pedir, id }, { skip }) => {
      skip('pendente: CA-104');
      // Arrange
      const { admin } = await preparar();
      // Act
      const resposta = await pedir(admin.aparelho, id, [ID_INEXISTENTE]);
      // Assert
      esperarRecusa(resposta, 404, 'nao_encontrado');
    },
  );

  test.for(OPERACOES.filter(({ nome }) => !nome.includes('inválida')))(
    'CA-104 $nome pelo administrador sem o aceite atual responde 403',
    async ({ pedir }, { skip }) => {
      skip('pendente: CA-104');
      // Arrange
      const { cenario, emAnalise } = await preparar();
      const { id, fotos } = await emAnalise(['retida']);
      const semAceite = await usuarioSemAceite(cenario);
      await cenario.concederPapelDeAdministrador(semAceite.conta.id);
      const antes = await cenario.despejarAnuncios();
      // Act
      const resposta = await pedir(semAceite.aparelho, id, fotos);
      // Assert
      esperarRecusa(resposta, 403, 'falta_aceite');
      expect(await cenario.despejarAnuncios()).toBe(antes);
    },
  );

  test.for(DECISOES)('CA-104 $nome pelo administrador, vindo de outro site, responde 403', async ({ pedir }, { skip }) => {
    skip('pendente: CA-104');
    // Arrange
    const { cenario, admin, emAnalise } = await preparar();
    const { id, fotos } = await emAnalise(['retida']);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await pedir(admin.aparelho.copiar({ origem: 'https://outro.test' }), id, fotos);
    // Assert
    esperarRecusa(resposta, 403, 'origem_recusada');
    expect(await cenario.despejarAnuncios()).toBe(antes);
  });

  test('CA-104 o papel retirado com a sessão aberta vale no pedido seguinte', async ({ skip }) => {
    skip('pendente: CA-104');
    // Arrange: um administrador que já consultou a fila.
    const { cenario, admin } = await preparar();
    const outro = await usuarioComAceite(cenario);
    await cenario.concederPapelDeAdministrador(outro.conta.id);
    expect((await pedirFila(outro.aparelho)).status).toBe(200);
    // Act
    await retirarPapel(outro.conta.id);
    // Assert
    esperarRecusa(await pedirFila(outro.aparelho), 404, 'nao_encontrado');
    expect((await pedirFila(admin.aparelho)).status).toBe(200);
  });

  test.for(DECISOES)('CA-104 $nome o próprio anúncio é aceito do administrador', async ({ pedir }, { skip }) => {
    skip('pendente: CA-104');
    // Arrange
    const { cenario, admin } = await preparar();
    const { id, fotos } = await gravarEmAnalise(cenario, admin.conta.id, ['retida']);
    // Act
    const resposta = await pedir(admin.aparelho, id, fotos);
    // Assert
    expect(resposta.status).toBeLessThan(300);
  });
});
