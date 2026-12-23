// GET /anuncios: CA-01 a CA-06.
// Para ativar um teste, implemente o harness e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import {
  ambienteLimpo,
  ESTADOS_NAO_ATIVOS,
  novoAnuncio,
  publicadoHa,
  type Ambiente,
  type NovoAnuncio,
  type Resposta,
} from '../suporte/ambiente.js';
import { montarCursor, type CorpoDeErro, type PaginaDeAnuncios, type Tipo } from '../suporte/contrato.js';

const TIPOS: Tipo[] = ['perdido', 'encontrado', 'doacao'];

function caminhoDaLista(parametros: Record<string, string> = {}): string {
  const busca = new URLSearchParams(parametros).toString();
  return busca ? `/anuncios?${busca}` : '/anuncios';
}

async function pedir(amb: Ambiente, parametros: Record<string, string> = {}) {
  const resposta = await amb.get(caminhoDaLista(parametros));
  expect(resposta.status).toBe(200);
  return resposta.json<PaginaDeAnuncios>();
}

/** Segue o cursor até o fim. O teto evita laço infinito se o cursor não avançar. */
async function percorrer(amb: Ambiente, parametros: Record<string, string> = {}) {
  const partes: PaginaDeAnuncios[] = [await pedir(amb, parametros)];
  let cursor = partes[0]?.proximoCursor;
  while (cursor && partes.length < 100) {
    const parte = await pedir(amb, { ...parametros, cursor });
    partes.push(parte);
    cursor = parte.proximoCursor;
  }
  return partes;
}

const ids = (parte: PaginaDeAnuncios) => parte.itens.map((item) => item.id);

/** Grava e devolve os ids na ordem esperada: publicação desc e, no empate, id desc. */
async function gravar(amb: Ambiente, anuncios: NovoAnuncio[]): Promise<string[]> {
  const gravados: { id: string; publicadoEm: string }[] = [];
  for (const anuncio of anuncios) {
    gravados.push({ id: await amb.inserirAnuncio(anuncio), publicadoEm: anuncio.publicadoEm });
  }
  return gravados
    .sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm) || b.id.localeCompare(a.id))
    .map((g) => g.id);
}

function esperarErroPadrao(resposta: Resposta, status: number): CorpoDeErro {
  expect(resposta.status).toBe(status);
  const corpo = resposta.json<CorpoDeErro>();
  expect(corpo.codigo).toEqual(expect.any(String));
  expect(corpo.mensagem).toEqual(expect.any(String));
  expect(corpo.codigoDaRequisicao).toEqual(expect.any(String));
  expect(resposta.texto).not.toMatch(/stack|select |drizzle|postgres|zoderror|node_modules/i);
  return corpo;
}

describe('CA-01 só anúncios Ativos, do mais recente ao mais antigo', () => {
  test('CA-01 devolve só os Ativos, em ordem de publicação, com os campos do item', async ({ skip }) => {
    skip('pendente: CA-01');
    // Arrange: um anúncio em cada estado; três Ativos gravados fora de ordem.
    const amb = await ambienteLimpo();
    for (const estado of ESTADOS_NAO_ATIVOS) {
      await amb.inserirAnuncio(novoAnuncio({ estado, publicadoEm: publicadoHa(0) }));
    }
    const esperados = await gravar(
      amb,
      [20, 5, 60].map((min) => novoAnuncio({ publicadoEm: publicadoHa(min) })),
    );
    // Act
    const pagina = await pedir(amb);
    // Assert
    expect(ids(pagina)).toEqual(esperados);
    expect(pagina.proximoCursor).toBeUndefined();
    expect(pagina.itens[0]).toMatchObject({
      tipo: 'perdido',
      titulo: expect.any(String),
      especie: 'cachorro',
      fotoPrincipal: expect.stringMatching(/^https?:\/\//),
      bairro: 'Centro',
      cidade: 'Salvador',
      uf: 'BA',
      dataDoOcorrido: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      publicadoEm: expect.stringMatching(/Z$/),
    });
  });

  test('CA-01 desempata pelo id quando a publicação é a mesma', async ({ skip }) => {
    skip('pendente: CA-01');
    // Arrange: cinco Ativos no mesmo instante.
    const amb = await ambienteLimpo();
    const esperados = await gravar(amb, Array.from({ length: 5 }, () => novoAnuncio()));
    // Act
    const primeira = await pedir(amb);
    const segunda = await pedir(amb);
    // Assert: id decrescente (suposição, ver o plano) e ordem estável.
    expect(ids(primeira)).toEqual(esperados);
    expect(ids(segunda)).toEqual(esperados);
  });

  test('CA-01 a foto principal do item é a de menor ordem', async ({ skip }) => {
    skip('pendente: CA-01');
    // Arrange: fotos gravadas fora de ordem.
    const amb = await ambienteLimpo();
    await amb.inserirAnuncio(
      novoAnuncio({
        fotos: [
          { ordem: 3, chave: 'testes/terceira.jpg' },
          { ordem: 1, chave: 'testes/primeira.jpg' },
          { ordem: 2, chave: 'testes/segunda.jpg' },
        ],
      }),
    );
    // Act
    const pagina = await pedir(amb);
    // Assert
    expect(pagina.itens[0]?.fotoPrincipal).toMatch(/testes\/primeira\.jpg$/);
  });
});

describe('CA-02 paginação por cursor', () => {
  test('CA-02 percorre 45 anúncios com datas repetidas em 20, 20 e 5, sem repetir nem pular', async ({ skip }) => {
    skip('pendente: CA-02');
    // Arrange: empates atravessando as duas fronteiras de parte (posições 18-23 e 38-41).
    const amb = await ambienteLimpo();
    const minuto = (i: number) => (i >= 18 && i <= 23 ? 18 : i >= 38 && i <= 41 ? 38 : i);
    const esperados = await gravar(
      amb,
      Array.from({ length: 45 }, (_, i) => novoAnuncio({ publicadoEm: publicadoHa(minuto(i)) })),
    );
    // Act
    const partes = await percorrer(amb);
    // Assert
    expect(partes.map((p) => p.itens.length)).toEqual([20, 20, 5]);
    expect(partes.flatMap(ids)).toEqual(esperados);
    expect(partes.at(-1)).not.toHaveProperty('proximoCursor');
  });

  test('CA-02 total múltiplo exato do limite: a última parte não traz cursor', async ({ skip }) => {
    skip('pendente: CA-02');
    // Arrange
    const amb = await ambienteLimpo();
    await gravar(amb, Array.from({ length: 40 }, (_, i) => novoAnuncio({ publicadoEm: publicadoHa(i) })));
    // Act
    const partes = await percorrer(amb);
    // Assert: sem uma terceira parte vazia.
    expect(partes.map((p) => p.itens.length)).toEqual([20, 20]);
    expect(partes[1]).not.toHaveProperty('proximoCursor');
  });

  test('CA-02 não pula publicações separadas por microssegundos', async ({ skip }) => {
    skip('pendente: CA-02');
    // Arrange: o PostgreSQL guarda microssegundos e o Date do JavaScript não.
    const amb = await ambienteLimpo();
    const esperados = await gravar(
      amb,
      ['000001', '000002', '000003'].map((us) =>
        novoAnuncio({ publicadoEm: `2026-01-10T12:00:00.${us}Z` }),
      ),
    );
    // Act
    const partes = await percorrer(amb, { limite: '1' });
    // Assert
    expect(partes.flatMap(ids)).toEqual(esperados);
  });

  test.for<{ nome: string; parametros: Record<string, string>; tamanho: number }>([
    { nome: 'padrão 20', parametros: {}, tamanho: 20 },
    { nome: 'mínimo 1', parametros: { limite: '1' }, tamanho: 1 },
    { nome: 'máximo 50', parametros: { limite: '50' }, tamanho: 50 },
  ])('CA-02 limite $nome', async (caso, { skip }) => {
    skip('pendente: CA-02');
    // Arrange
    const amb = await ambienteLimpo();
    await gravar(amb, Array.from({ length: 51 }, (_, i) => novoAnuncio({ publicadoEm: publicadoHa(i) })));
    // Act
    const pagina = await pedir(amb, caso.parametros);
    // Assert
    expect(pagina.itens).toHaveLength(caso.tamanho);
    expect(pagina.proximoCursor).toEqual(expect.any(String));
  });
});

describe('CA-03 mudanças entre duas partes', () => {
  test('CA-03 anúncio publicado depois da primeira parte não faz repetir nenhum item', async ({ skip }) => {
    skip('pendente: CA-03');
    // Arrange
    const amb = await ambienteLimpo();
    const esperados = await gravar(
      amb,
      Array.from({ length: 25 }, (_, i) => novoAnuncio({ publicadoEm: publicadoHa(i + 10) })),
    );
    const primeira = await pedir(amb);
    // Act
    await amb.inserirAnuncio(novoAnuncio({ publicadoEm: publicadoHa(0) }));
    const segunda = await pedir(amb, { cursor: primeira.proximoCursor! });
    // Assert
    expect(ids(segunda)).toEqual(esperados.slice(20));
  });

  test('CA-03 item do cursor deixa de ser Ativo e a lista continua do mesmo ponto', async ({ skip }) => {
    skip('pendente: CA-03');
    // Arrange
    const amb = await ambienteLimpo();
    const esperados = await gravar(
      amb,
      Array.from({ length: 25 }, (_, i) => novoAnuncio({ publicadoEm: publicadoHa(i) })),
    );
    const primeira = await pedir(amb);
    // Act: encerra o último item da primeira parte.
    await amb.mudarEstado(esperados[19]!, 'encerrado');
    const segunda = await pedir(amb, { cursor: primeira.proximoCursor! });
    // Assert
    expect(ids(segunda)).toEqual(esperados.slice(20));
  });
});

describe('CA-04 lista vazia', () => {
  test('CA-04 sem nenhum anúncio Ativo, responde 200 com lista vazia e sem cursor', async ({ skip }) => {
    skip('pendente: CA-04');
    // Arrange: só estados não visíveis.
    const amb = await ambienteLimpo();
    for (const estado of ESTADOS_NAO_ATIVOS) {
      await amb.inserirAnuncio(novoAnuncio({ estado }));
    }
    // Act
    const pagina = await pedir(amb);
    // Assert
    expect(pagina.itens).toEqual([]);
    expect(pagina).not.toHaveProperty('proximoCursor');
  });

  test('CA-04 sem Ativo do tipo filtrado, responde 200 com lista vazia', async ({ skip }) => {
    skip('pendente: CA-04');
    // Arrange
    const amb = await ambienteLimpo();
    await amb.inserirAnuncio(novoAnuncio({ tipo: 'perdido' }));
    // Act
    const pagina = await pedir(amb, { tipo: 'doacao' });
    // Assert
    expect(pagina.itens).toEqual([]);
    expect(pagina).not.toHaveProperty('proximoCursor');
  });
});

describe('CA-05 filtro por tipo', () => {
  test.for(TIPOS)('CA-05 filtro %s vale em todas as partes e ao repetir o pedido', async (tipo, { skip }) => {
    skip('pendente: CA-05');
    // Arrange: 25 do tipo filtrado, intercalados com os outros dois.
    const amb = await ambienteLimpo();
    const anuncios = Array.from({ length: 75 }, (_, i) =>
      novoAnuncio({ tipo: TIPOS[i % 3]!, publicadoEm: publicadoHa(i) }),
    );
    await gravar(amb, anuncios);
    // Act
    const partes = await percorrer(amb, { tipo });
    const repetida = await pedir(amb, { tipo });
    // Assert
    expect(partes.map((p) => p.itens.length)).toEqual([20, 5]);
    expect(partes.flatMap((p) => p.itens).every((item) => item.tipo === tipo)).toBe(true);
    expect(ids(repetida)).toEqual(ids(partes[0]!));
  });

  test('CA-05 cursor obtido sem filtro, combinado com filtro, devolve só o tipo filtrado', async ({ skip }) => {
    skip('pendente: CA-05');
    // Arrange
    const amb = await ambienteLimpo();
    await gravar(
      amb,
      Array.from({ length: 30 }, (_, i) =>
        novoAnuncio({ tipo: TIPOS[i % 3]!, publicadoEm: publicadoHa(i) }),
      ),
    );
    const semFiltro = await pedir(amb, { limite: '5' });
    // Act
    const pagina = await pedir(amb, { tipo: 'doacao', cursor: semFiltro.proximoCursor! });
    // Assert
    expect(pagina.itens.length).toBeGreaterThan(0);
    expect(pagina.itens.every((item) => item.tipo === 'doacao')).toBe(true);
  });
});

describe('CA-06 entrada inválida', () => {
  test.for([
    { nome: 'tipo inexistente', consulta: 'tipo=passaro' },
    { nome: 'tipo vazio', consulta: 'tipo=' },
    { nome: 'limite 0', consulta: 'limite=0' },
    { nome: 'limite 51', consulta: 'limite=51' },
    { nome: 'limite negativo', consulta: 'limite=-1' },
    { nome: 'limite não numérico', consulta: 'limite=abc' },
    { nome: 'limite fracionário', consulta: 'limite=1.5' },
    { nome: 'cursor de outro formato', consulta: 'cursor=abc' },
    {
      nome: 'cursor em base64 de outro conteúdo',
      consulta: `cursor=${Buffer.from('{"pagina":2}').toString('base64url')}`,
    },
  ])('CA-06 responde 400 no formato padrão para $nome', async (caso, { skip }) => {
    skip('pendente: CA-06');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const resposta = await amb.get(`/anuncios?${caso.consulta}`);
    // Assert
    esperarErroPadrao(resposta, 400);
  });

  test.for([
    { nome: 'truncado', adulterar: (c: string) => c.slice(0, Math.floor(c.length / 2)) },
    { nome: 'com lixo no fim', adulterar: (c: string) => `${c}!!lixo` },
    { nome: 'com o começo trocado', adulterar: (c: string) => `%%%${c.slice(3)}` },
  ])('CA-06 responde 400 para cursor verdadeiro $nome', async (caso, { skip }) => {
    skip('pendente: CA-06');
    // Arrange: um cursor verdadeiro.
    const amb = await ambienteLimpo();
    await gravar(amb, [0, 1].map((min) => novoAnuncio({ publicadoEm: publicadoHa(min) })));
    const { proximoCursor } = await pedir(amb, { limite: '1' });
    // Act
    const resposta = await amb.get(caminhoDaLista({ cursor: caso.adulterar(proximoCursor!) }));
    // Assert
    esperarErroPadrao(resposta, 400);
  });

  test('CA-06 aceita cursor alterado, mas bem formado', async ({ skip }) => {
    skip('pendente: CA-06');
    // Arrange: o cursor não é assinado, então um montado fora da API vale.
    const amb = await ambienteLimpo();
    const esperados = await gravar(
      amb,
      [0, 10, 20].map((min) => novoAnuncio({ publicadoEm: publicadoHa(min) })),
    );
    const cursor = montarCursor(publicadoHa(5), 'ffffffff-ffff-7fff-bfff-ffffffffffff');
    // Act
    const pagina = await pedir(amb, { cursor });
    // Assert: a lista segue da posição que o cursor indica.
    expect(ids(pagina)).toEqual(esperados.slice(1));
  });

  test('CA-06 o código do erro é estável e o código da requisição muda', async ({ skip }) => {
    skip('pendente: CA-06');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const um = esperarErroPadrao(await amb.get('/anuncios?limite=0'), 400);
    const dois = esperarErroPadrao(await amb.get('/anuncios?limite=0'), 400);
    // Assert
    expect(dois.codigo).toBe(um.codigo);
    expect(dois.codigoDaRequisicao).not.toBe(um.codigoDaRequisicao);
  });

  test('CA-06 ignora parâmetro desconhecido', async ({ skip }) => {
    skip('pendente: CA-06');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio());
    // Act
    const pagina = await pedir(amb, { utm_source: 'whatsapp', qualquer: '1' });
    // Assert
    expect(ids(pagina)).toEqual([id]);
  });
});
