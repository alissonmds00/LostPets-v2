// A decisão do administrador: liberar (CA-102), suspender (CA-103), uma só decisão vale (CA-105) e a auditoria
// (CA-108).
// Para ativar um teste, o harness de `suporte/moderacao.ts` precisa estar implementado; confira os nomes em
// `suporte/nomes-da-moderacao.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { pedirContato } from '../suporte/contato.js';
import { encerrar, listarProprios } from '../suporte/encerramento.js';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  ACAO_DA_DECISAO,
  administrador,
  cenarioDeModeracao,
  CODIGO_ANUNCIO_MUDOU,
  COMUM,
  detalhePublico,
  emFila,
  esperarChamadas,
  esperarEstado,
  esperarRecusa,
  esperarVerificacoes,
  fila,
  foto,
  FOTO_DE_CASO,
  gravarEmAnalise,
  idsPublicos,
  lerFila,
  lerSituacao,
  liberar,
  pedirFila,
  publicarCom,
  registrosDeDecisao,
  semCobrir,
  suspender,
  verificacoesDe,
  worker,
  type Verificacao,
} from '../suporte/moderacao.js';
import { anunciosDe, edicaoDe, publicar, novoEnvio } from '../suporte/publicacao.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';

async function preparar(verificacoes: Verificacao[] = ['retida']) {
  const base = await cenarioDeModeracao();
  const admin = await administrador(base.cenario);
  const anuncio = await gravarEmAnalise(base.cenario, base.dono.conta.id, verificacoes);
  await base.cenario.inserirContato(anuncio.id, { nome: 'Zuleica Sentinela', whatsapp: '+5571987650123' });
  return { ...base, admin, ...anuncio };
}

const naFila = async (aparelho: Aparelho) => (await lerFila(aparelho)).itens.map((item) => item.id);

/** Publica com uma foto retida e espera o resultado: é o caminho inteiro até a fila. */
async function publicadoComRetida() {
  const base = await cenarioDeModeracao();
  const admin = await administrador(base.cenario);
  const id = await publicarCom(base.dono.aparelho, FOTO_DE_CASO.retida.largura, FOTO_DE_CASO.coberta.largura);
  await esperarVerificacoes(id, 'retida', 'coberta');
  const [item] = (await lerFila(admin.aparelho)).itens;
  return { ...base, admin, id, fotos: item!.fotos.map((f) => f.id) };
}

describe('CA-102 a liberação deixa o anúncio Ativo com a cobertura escolhida', () => {
  test('CA-102 com o resultado automático invertido, vale o que o administrador marcou', async () => {
    // Arrange: a primeira veio retida, a segunda coberta.
    const { cenario, openai, admin, id, fotos } = await publicadoComRetida();
    const { publicadoEm } = await lerSituacao(id);
    openai.esquecer();
    // Act
    const resposta = await liberar(admin.aparelho, id, [
      { id: fotos[0], coberta: true },
      { id: fotos[1], coberta: false },
    ]);
    // Assert
    expect(resposta.status).toBeLessThan(300);
    expect((await lerSituacao(id)).estado).toBe('ativo');
    expect((await lerSituacao(id)).publicadoEm).toBe(publicadoEm);
    expect(await verificacoesDe(id)).toEqual(['coberta', 'aprovada']);
    expect((await detalhePublico(cenario, id)).fotos.map((f) => f.coberta)).toEqual([true, false]);
    expect(await idsPublicos(cenario)).toEqual([id]);
    expect(await naFila(admin.aparelho)).toEqual([]);
    await fila.aguardar();
    expect(openai.recebidos()).toEqual([]);
  });

  test('CA-102 sem resultado automático, libera e as fotos contam como verificadas', async () => {
    // Arrange
    const { openai, admin, id, fotos } = await preparar(['pendente', 'pendente']);
    // Act
    const resposta = await liberar(admin.aparelho, id, semCobrir(fotos));
    // Assert
    expect(resposta.status).toBeLessThan(300);
    expect((await lerSituacao(id)).estado).toBe('ativo');
    expect(await verificacoesDe(id)).toEqual(['aprovada', 'aprovada']);
    await fila.reconciliar();
    await fila.aguardar();
    expect(openai.recebidos()).toEqual([]);
  });

  test('CA-102 CA-95 a foto liberada que fica na edição seguinte não é verificada de novo', async () => {
    // Arrange
    const { openai, dono, admin, id, fotos } = await publicadoComRetida();
    expect((await liberar(admin.aparelho, id, semCobrir(fotos))).status).toBeLessThan(300);
    openai.esquecer();
    const edicao = await edicaoDe(dono.aparelho, id);
    // Act
    esperarSucesso(
      await anunciosDe(dono.aparelho).editar(id, { ...edicao, fotos: [...edicao.fotos, await foto(COMUM.primeira)] }),
    );
    // Assert
    await esperarEstado(id, 'ativo');
    expect(openai.recebidos().map((pedido) => pedido.largura)).toEqual([COMUM.primeira]);
    expect(await verificacoesDe(id)).toEqual(['aprovada', 'aprovada', 'aprovada']);
  });

  test.for([
    { caso: 'com foto repetida', montar: ([a, b]: string[]) => semCobrir([a!, b!, a!]) },
    { caso: 'sem a marcação', montar: ([a, b]: string[]) => [{ id: a }, { id: b, coberta: false }] },
    { caso: 'com marcação em texto', montar: ([a, b]: string[]) => [{ id: a, coberta: 'sim' }, { id: b, coberta: false }] },
    { caso: 'sem nenhuma foto', montar: () => [] },
    { caso: 'sem a lista', montar: () => undefined },
  ])('CA-102 $caso, responde 400 sem efeito', async ({ montar }) => {
    // Arrange
    const { cenario, admin, id, fotos } = await preparar(['retida', 'aprovada']);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await liberar(admin.aparelho, id, montar(fotos));
    // Assert
    esperarRecusa(resposta, 400, 'requisicao_invalida');
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test('CA-102 o anúncio que não existe responde 404 mesmo com a entrada inválida', async () => {
    // Arrange
    const { admin } = await preparar();
    // Act e assert
    esperarRecusa(await liberar(admin.aparelho, ID_INEXISTENTE, []), 404, 'nao_encontrado');
  });
});

describe('CA-103 a suspensão tira o anúncio de vez', () => {
  test('CA-103 o anúncio da fila fica Suspenso, fora do público e da fila, e o anunciante o vê assim', async ({ skip }) => {
    skip('pendente: CA-103');
    // Arrange
    const { cenario, openai, dono, admin, id, fotos } = await publicadoComRetida();
    const interessado = await usuarioComAceite(cenario);
    openai.esquecer();
    // Act
    const resposta = await suspender(admin.aparelho, id, fotos);
    // Assert
    expect(resposta.status).toBeLessThan(300);
    expect((await lerSituacao(id)).estado).toBe('suspenso');
    expect((await cenario.get(`/anuncios/${id}`)).status).toBe(404);
    expect(await idsPublicos(cenario)).toEqual([]);
    expect((await pedirContato(interessado.aparelho, id)).status).toBe(404);
    expect(await naFila(admin.aparelho)).toEqual([]);
    expect((await listarProprios(dono.aparelho)).itens).toMatchObject([{ id, estado: 'suspenso' }]);
    await fila.reconciliar();
    await fila.aguardar();
    expect(openai.recebidos()).toEqual([]);
  });

  test('CA-103 suspenso, não se edita, não se encerra e não se libera', async ({ skip }) => {
    skip('pendente: CA-103');
    // Arrange
    const { cenario, dono, admin, id, fotos } = await preparar();
    const edicao = await edicaoDe(dono.aparelho, id);
    expect((await suspender(admin.aparelho, id, fotos)).status).toBeLessThan(300);
    const antes = await cenario.despejarAnuncios();
    // Act
    const editado = await anunciosDe(dono.aparelho).editar(id, edicao);
    const encerrado = await encerrar(dono.aparelho, id, 'outro');
    const liberado = await liberar(admin.aparelho, id, semCobrir(fotos));
    // Assert
    esperarRecusa(editado, 409, 'anuncio_nao_editavel');
    expect(encerrado.status).toBe(409);
    esperarRecusa(liberado, 409, CODIGO_ANUNCIO_MUDOU);
    expect(await cenario.despejarAnuncios()).toBe(antes);
  });

  test('CA-103 o suspenso continua contando no limite da conta', async ({ skip }) => {
    skip('pendente: CA-103');
    // Arrange: a conta só pode um.
    const { cenario, dono } = await cenarioDeModeracao({ limiteDeAnuncios: 1 });
    const admin = await administrador(cenario);
    const id = await publicar(dono.aparelho, await novoEnvio({}, { fotos: [await foto(FOTO_DE_CASO.retida.largura)] }));
    await esperarVerificacoes(id, 'retida');
    const [item] = (await lerFila(admin.aparelho)).itens;
    expect((await suspender(admin.aparelho, id, item!.fotos.map((f) => f.id))).status).toBeLessThan(300);
    // Act
    const resposta = await anunciosDe(dono.aparelho).publicar(await novoEnvio({}, { fotos: [await foto(COMUM.primeira)] }));
    // Assert
    esperarRecusa(resposta, 409, 'limite_atingido');
  });
});

type Decisao = (aparelho: Aparelho, id: string, fotos: string[]) => ReturnType<typeof liberar>;
const LIBERAR: Decisao = (aparelho, id, fotos) => liberar(aparelho, id, semCobrir(fotos));
const SUSPENDER: Decisao = (aparelho, id, fotos) => suspender(aparelho, id, fotos);

describe('CA-105 só a primeira decisão vale', () => {
  test.for([
    { primeira: 'liberar', segunda: 'suspender', um: LIBERAR, outro: SUSPENDER, estado: 'ativo' },
    { primeira: 'suspender', segunda: 'liberar', um: SUSPENDER, outro: LIBERAR, estado: 'suspenso' },
    { primeira: 'liberar', segunda: 'liberar', um: LIBERAR, outro: LIBERAR, estado: 'ativo' },
    { primeira: 'suspender', segunda: 'suspender', um: SUSPENDER, outro: SUSPENDER, estado: 'suspenso' },
  ])(
    'CA-105 $primeira e $segunda ao mesmo tempo: só um vale, e a outra é recusada',
    async ({ um, outro, estado }, { skip }) => {
      skip('pendente: CA-105');
      // Arrange: dois administradores.
      const { cenario, admin, id, fotos } = await preparar();
      const segundo = await administrador(cenario);
      // Act
      const [a, b] = await emFila(
        cenario,
        id,
        () => um(admin.aparelho, id, fotos),
        () => outro(segundo.aparelho, id, fotos),
      );
      // Assert
      expect(a.status).toBeLessThan(300);
      esperarRecusa(b, 409, CODIGO_ANUNCIO_MUDOU);
      expect((await lerSituacao(id)).estado).toBe(estado);
      expect(await registrosDeDecisao(cenario)).toHaveLength(1);
    },
  );

  test.for([
    { decisao: 'liberar', agir: LIBERAR },
    { decisao: 'suspender', agir: SUSPENDER },
  ])('CA-105 $decisao quando o anunciante trocou uma foto é recusado', async ({ agir }, { skip }) => {
    skip('pendente: CA-105');
    // Arrange: a tela do administrador tem as fotos antigas.
    const { cenario, dono, admin, id, fotos } = await preparar(['retida', 'aprovada']);
    await worker.parar();
    const edicao = await edicaoDe(dono.aparelho, id);
    esperarSucesso(
      await anunciosDe(dono.aparelho).editar(id, { ...edicao, fotos: [edicao.fotos[0]!, await foto(COMUM.primeira)] }),
    );
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await agir(admin.aparelho, id, fotos);
    // Assert
    esperarRecusa(resposta, 409, CODIGO_ANUNCIO_MUDOU);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test.for([
    { decisao: 'liberar', agir: LIBERAR },
    { decisao: 'suspender', agir: SUSPENDER },
  ])('CA-105 $decisao com foto faltando é recusado: as fotos informadas não são as atuais', async ({ agir }, { skip }) => {
    skip('pendente: CA-105');
    // Arrange
    const { cenario, admin, id, fotos } = await preparar(['retida', 'aprovada']);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await agir(admin.aparelho, id, fotos.slice(0, 1));
    // Assert
    esperarRecusa(resposta, 409, CODIGO_ANUNCIO_MUDOU);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test.for([
    { decisao: 'liberar', agir: LIBERAR },
    { decisao: 'suspender', agir: SUSPENDER },
  ])('CA-105 $decisao quando o anúncio já saiu de Em análise é recusado', async ({ agir }, { skip }) => {
    skip('pendente: CA-105');
    // Arrange
    const { cenario, dono, admin, id, fotos } = await preparar();
    esperarSucesso(await encerrar(dono.aparelho, id, 'outro'));
    // Act
    const resposta = await agir(admin.aparelho, id, fotos);
    // Assert
    esperarRecusa(resposta, 409, CODIGO_ANUNCIO_MUDOU);
    expect((await lerSituacao(id)).estado).toBe('encerrado');
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test.for([
    { caso: 'o encerramento', decisao: LIBERAR, vence: 'encerramento' },
    { caso: 'o encerramento', decisao: SUSPENDER, vence: 'decisao' },
    { caso: 'a edição', decisao: LIBERAR, vence: 'edicao' },
    { caso: 'a edição', decisao: SUSPENDER, vence: 'decisao' },
  ] as const)('CA-105 decisão junto com $caso, e vence $vence', async ({ caso, decisao, vence }, { skip }) => {
    skip('pendente: CA-105');
    // Arrange: a edição troca uma foto, e por isso muda o que a tela tinha.
    const { cenario, dono, admin, id, fotos } = await preparar(['retida', 'aprovada']);
    await worker.parar();
    const edicao = await edicaoDe(dono.aparelho, id);
    const nova = { ...edicao, fotos: [edicao.fotos[0]!, await foto(COMUM.primeira)] };
    const doDono = () =>
      caso === 'a edição' ? anunciosDe(dono.aparelho).editar(id, nova) : encerrar(dono.aparelho, id, 'outro');
    const doAdmin = () => decisao(admin.aparelho, id, fotos);
    // Act
    const [primeira, segunda] =
      vence === 'decisao' ? await emFila(cenario, id, doAdmin, doDono) : await emFila(cenario, id, doDono, doAdmin);
    // Assert
    expect(primeira.status).toBeLessThan(300);
    expect(segunda.status).toBe(409);
    expect(await registrosDeDecisao(cenario)).toHaveLength(vence === 'decisao' ? 1 : 0);
  });

  test.for([
    { decisao: 'liberar', agir: LIBERAR, estado: 'ativo' },
    { decisao: 'suspender', agir: SUSPENDER, estado: 'suspenso' },
  ])('CA-105 $decisao junto com o resultado automático: a decisão fica', async ({ agir, estado }, { skip }) => {
    skip('pendente: CA-105');
    // Arrange: o resultado reteria a foto.
    const { cenario, openai, dono } = await cenarioDeModeracao();
    const admin = await administrador(cenario);
    const soltar = openai.segurar();
    const id = await publicarCom(dono.aparelho, FOTO_DE_CASO.retida.largura);
    await esperarChamadas(openai, 1);
    const { fotos } = await edicaoDe(dono.aparelho, id);
    const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'em_analise');
    // Act: a decisão entra na fila da linha antes do resultado.
    let decidindo: ReturnType<Decisao>;
    try {
      decidindo = agir(admin.aparelho, id, fotos as string[]);
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
      soltar();
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(2);
    } finally {
      await confirmar();
      soltar();
    }
    const resposta = await decidindo;
    // Assert
    await fila.aguardar();
    expect(resposta.status).toBeLessThan(300);
    expect((await lerSituacao(id)).estado).toBe(estado);
  });
});

describe('CA-108 toda decisão é auditada na mesma transação', () => {
  test.for([
    { nome: 'a liberação', agir: LIBERAR, acao: ACAO_DA_DECISAO.liberado },
    { nome: 'a suspensão', agir: SUSPENDER, acao: ACAO_DA_DECISAO.suspenso },
  ])('CA-108 $nome gera um registro, com a conta do administrador e o anúncio', async ({ agir, acao }, { skip }) => {
    skip('pendente: CA-108');
    // Arrange
    const { cenario, dono, admin, id, fotos } = await preparar();
    // Act
    const resposta = await agir(admin.aparelho, id, fotos);
    // Assert
    expect(resposta.status).toBeLessThan(300);
    const registros = await registrosDeDecisao(cenario);
    expect(registros).toMatchObject([{ acao, contaId: admin.conta.id }]);
    expect(JSON.stringify(registros[0]!.linha)).toContain(id);
    expect(JSON.stringify(registros[0]!.linha)).not.toContain(dono.conta.email);
  });

  test('CA-108 o resultado automático não gera registro', async () => {
    // Arrange
    const { cenario, dono } = await cenarioDeModeracao();
    // Act: um aprovado, um coberto e um retido.
    const ativo = await publicarCom(dono.aparelho, COMUM.primeira, FOTO_DE_CASO.coberta.largura);
    const retido = await publicarCom(dono.aparelho, FOTO_DE_CASO.retida.largura);
    await esperarEstado(ativo, 'ativo');
    await esperarVerificacoes(retido, 'retida');
    // Assert
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test('CA-108 a decisão recusada não gera registro', async ({ skip }) => {
    skip('pendente: CA-108');
    // Arrange
    const { cenario, dono, admin, id, fotos } = await preparar();
    // Act: sem papel, foto que não é do anúncio e anúncio que não existe.
    const respostas = [
      await liberar(dono.aparelho, id, semCobrir(fotos)),
      await suspender(admin.aparelho, id, [ID_INEXISTENTE]),
      await suspender(admin.aparelho, ID_INEXISTENTE, fotos),
    ];
    // Assert
    expect(respostas.map((r) => r.status)).toEqual([404, 409, 404]);
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test.for([
    { nome: 'liberar', agir: LIBERAR },
    { nome: 'suspender', agir: SUSPENDER },
  ])('CA-108 falhando a auditoria, $nome não muda nada', async ({ agir }, { skip }) => {
    skip('pendente: CA-108');
    // Arrange
    const { cenario, admin, id, fotos } = await preparar(['retida', 'pendente']);
    const antes = await cenario.despejarAnuncios();
    const liberarAuditoria = await cenario.impedirAuditoria();
    // Act
    let status: number;
    try {
      status = (await agir(admin.aparelho, id, fotos)).status;
    } finally {
      await liberarAuditoria();
    }
    // Assert
    expect(status).toBeGreaterThanOrEqual(500);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeDecisao(cenario)).toEqual([]);
    expect(await naFila(admin.aparelho)).toEqual([id]);
  });

  test.for([
    { nome: 'liberar', agir: LIBERAR },
    { nome: 'suspender', agir: SUSPENDER },
  ])('CA-108 com o banco fora do ar, $nome responde 503 sem mudança', async ({ agir }, { skip }) => {
    skip('pendente: CA-108');
    // Arrange
    const { cenario, admin, id, fotos } = await preparar();
    const antes = await cenario.despejarAnuncios();
    await cenario.derrubarBanco();
    // Act
    let status: number;
    try {
      status = (await agir(admin.aparelho, id, fotos)).status;
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toBe(503);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect((await pedirFila(admin.aparelho)).status).toBe(200);
  });

  test('CA-108 com a confirmação do banco perdida, responde sem_confirmacao, e repetir não registra outra', async ({
    skip,
  }) => {
    skip('pendente: CA-108');
    // Arrange
    const { cenario, admin, id, fotos } = await preparar();
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Awaited<ReturnType<Decisao>>;
    try {
      resposta = await LIBERAR(admin.aparelho, id, fotos);
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert: aqui, o banco confirmou.
    esperarRecusa(resposta, 503, 'sem_confirmacao');
    esperarRecusa(await LIBERAR(admin.aparelho, id, fotos), 409, CODIGO_ANUNCIO_MUDOU);
    expect(await registrosDeDecisao(cenario)).toHaveLength(1);
  });
});
