// GET /anuncios e GET /anuncios/{id} com ponto de partida e raio: CA-64, CA-65, CA-66, CA-70, CA-71 e CA-72.
// Para ativar um teste, confira os nomes em `suporte/busca.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import {
  ambienteLimpo,
  ESTADOS_NAO_ATIVOS,
  publicadoHa,
  type NovoAnuncio,
  type Resposta,
} from '../suporte/ambiente.js';
import {
  anuncioEm,
  BASE,
  CAMPO_DA_DISTANCIA,
  CODIGO,
  deslocar,
  detalhar,
  DISTANCIA,
  gravarEm,
  ids,
  LIMITES_DO_RAIO,
  listar,
  pedirDetalhe,
  pedirLista,
  percorrer,
  RAIOS,
  type Busca,
  type Ponto,
} from '../suporte/busca.js';
import type { CorpoDeErro, Tipo } from '../suporte/contrato.js';
import { cenarioDeCep } from '../suporte/cep.js';

const TIPOS: Tipo[] = ['perdido', 'encontrado', 'doacao'];
const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';
const CHAVE_DE_COORDENADA = /"(latitude|longitude|lat|lng|lon|metros|localizacao\w*|coordenada\w*|coordinates|origem\w*)"\s*:/i;

function esperarRecusa(resposta: Resposta, codigo: string) {
  expect(resposta.status).toBe(400);
  expect(resposta.json<CorpoDeErro>().codigo).toBe(codigo);
  expect(resposta.texto).not.toMatch(/stack|select |drizzle|postgres|zoderror|node_modules/i);
}

describe('CA-64 filtro por raio', () => {
  test.for(LIMITES_DO_RAIO)(
    'CA-64 raio de $raio km: só os de dentro, do mais recente ao mais antigo',
    async ({ raio, dentro, fora }, { skip }) => {
      skip('pendente: CA-64');
      // Arrange: o mais recente de todos fica logo fora.
      const amb = await ambienteLimpo();
      const [, noLimite, noPonto] = await gravarEm(amb, [
        [deslocar(BASE, fora[0], fora[1]), 0],
        [deslocar(BASE, dentro[0], dentro[1]), 1],
        [BASE, 2],
      ]);
      // Act
      const pagina = await listar(amb, { ponto: BASE, raio });
      // Assert
      expect(ids(pagina)).toEqual([noLimite, noPonto]);
    },
  );

  // Uma conta em graus daria o mesmo resultado nos dois lugares. 0,01 grau de longitude mede 1,113 km no
  // equador e 0,965 km a 30 graus: no norte, 8 passos estão a 8,91 km e 9, a 10,02; no sul, 10 a 9,65 e 11 a 10,61.
  test.for([
    { onde: 'no norte', ponto: { latitude: 0, longitude: -51.1 }, dentro: 8, fora: 9 },
    { onde: 'no sul', ponto: { latitude: -30, longitude: -51.2 }, dentro: 10, fora: 11 },
  ])('CA-64 $onde, o raio de 10 km é medido em metros', async ({ ponto, dentro, fora }, { skip }) => {
    skip('pendente: CA-64');
    // Arrange
    const amb = await ambienteLimpo();
    const [esperado] = await gravarEm(amb, [
      [deslocar(ponto, 0, dentro), 1],
      [deslocar(ponto, 0, fora), 0],
    ]);
    // Act
    const pagina = await listar(amb, { ponto, raio: 10 });
    // Assert
    expect(ids(pagina)).toEqual([esperado]);
  });

  test('CA-64 anúncio com origem cidade entra pelo centro da cidade', async ({ skip }) => {
    skip('pendente: CA-64');
    // Arrange
    const amb = await ambienteLimpo();
    const [dentro] = await gravarEm(amb, [
      [deslocar(BASE, 0, 3), 1, { origemDoPonto: 'cidade' }],
      [deslocar(BASE, 0, 30), 0, { origemDoPonto: 'cidade' }],
    ]);
    // Act
    const pagina = await listar(amb, { ponto: BASE, raio: 5 });
    // Assert
    expect(ids(pagina)).toEqual([dentro]);
  });

  test('CA-64 anúncio dentro do raio, mas não Ativo, fica fora', async ({ skip }) => {
    skip('pendente: CA-64');
    // Arrange
    const amb = await ambienteLimpo();
    for (const estado of ESTADOS_NAO_ATIVOS) await amb.inserirAnuncio(anuncioEm(BASE, { estado }));
    const ativo = await amb.inserirAnuncio(anuncioEm(BASE));
    // Act
    const pagina = await listar(amb, { ponto: BASE, raio: 50 });
    // Assert
    expect(ids(pagina)).toEqual([ativo]);
  });

  test('CA-64 com o banco indisponível, a lista por raio e o detalhe com ponto respondem 503', async ({ skip }) => {
    skip('pendente: CA-64');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(anuncioEm(BASE));
    await amb.derrubarBanco();
    // Act
    const respostas = [await pedirLista(amb, { ponto: BASE, raio: 10 }), await pedirDetalhe(amb, id, BASE)];
    await amb.restaurarBanco();
    // Assert
    expect(respostas.map(({ status }) => status)).toEqual([503, 503]);
  });
});

describe('CA-65 raio com tipo e "Ver mais"', () => {
  test.for(TIPOS)('CA-65 raio com o tipo %s: os dois filtros valem', async (tipo, { skip }) => {
    skip('pendente: CA-65');
    // Arrange: cada tipo dentro e fora do raio.
    const amb = await ambienteLimpo();
    const esperados: string[] = [];
    for (const [i, outro] of TIPOS.entries()) {
      const [dentro] = await gravarEm(amb, [
        [BASE, i, { tipo: outro }],
        [deslocar(BASE, 0, 20), i, { tipo: outro }],
      ]);
      if (outro === tipo) esperados.push(dentro!);
    }
    // Act
    const pagina = await listar(amb, { ponto: BASE, raio: 10, tipo });
    // Assert
    expect(ids(pagina)).toEqual(esperados);
  });

  test('CA-65 "Ver mais" percorre o raio sem repetir nem pular, com publicações no mesmo instante', async ({ skip }) => {
    skip('pendente: CA-65');
    // Arrange: 45 dentro, com empates nas fronteiras das partes, e 20 fora intercalados.
    const amb = await ambienteLimpo();
    const minuto = (i: number) => (i >= 18 && i <= 23 ? 18 : i >= 38 && i <= 41 ? 38 : i);
    const dentro = await gravarEm(
      amb,
      Array.from({ length: 45 }, (_, i) => [deslocar(BASE, 0, i % 5), minuto(i)] as [Ponto, number]),
    );
    await gravarEm(amb, Array.from({ length: 20 }, (_, i) => [deslocar(BASE, 0, 20), i * 2] as [Ponto, number]));
    // Act
    const partes = await percorrer(amb, { ponto: BASE, raio: 10 });
    // Assert
    expect(partes.map((parte) => parte.itens.length)).toEqual([20, 20, 5]);
    const vistos = partes.flatMap(ids);
    expect(new Set(vistos).size).toBe(45);
    expect([...vistos].sort()).toEqual([...dentro].sort());
    const instantes = partes.flatMap((parte) => parte.itens).map((item) => item.publicadoEm);
    expect(instantes).toEqual([...instantes].sort().reverse());
  });

  test('CA-65 anúncio publicado ou retirado entre duas partes não faz repetir nem pular os demais', async ({ skip }) => {
    skip('pendente: CA-65');
    // Arrange
    const amb = await ambienteLimpo();
    const esperados = await gravarEm(amb, Array.from({ length: 25 }, (_, i) => [BASE, i + 10] as [Ponto, number]));
    const primeira = await listar(amb, { ponto: BASE, raio: 10 });
    // Act: entra um no começo, e sai o do cursor.
    await amb.inserirAnuncio(anuncioEm(BASE, { publicadoEm: publicadoHa(0) }));
    await amb.mudarEstado(esperados[19]!, 'encerrado');
    const segunda = await listar(amb, { ponto: BASE, raio: 10, cursor: primeira.proximoCursor! });
    // Assert
    expect(ids(segunda)).toEqual(esperados.slice(20));
  });
});

const RAIOS_INVALIDOS = [
  { caso: '0', raio: 0 },
  { caso: '3', raio: 3 },
  { caso: '100', raio: 100 },
  { caso: 'negativo', raio: -5 },
  { caso: 'decimal', raio: '2.5' },
  { caso: 'texto', raio: 'dez' },
  { caso: 'vazio', raio: '' },
];

const PONTOS_INVALIDOS: { caso: string; ponto: Busca['ponto'] }[] = [
  { caso: 'só a latitude', ponto: { latitude: -13 } },
  { caso: 'só a longitude', ponto: { longitude: -40 } },
  { caso: 'latitude em texto', ponto: { latitude: 'aqui', longitude: -40 } },
  { caso: 'longitude vazia', ponto: { latitude: -13, longitude: '' } },
  { caso: 'latitude infinita', ponto: { latitude: 'Infinity', longitude: -40 } },
  { caso: 'latitude fora da faixa', ponto: { latitude: -91, longitude: -40 } },
  { caso: 'longitude fora da faixa', ponto: { latitude: -13, longitude: 181 } },
];

const LISBOA = { latitude: 38.72, longitude: -9.14 };

describe('CA-66 entrada inválida', () => {
  test.for(RAIOS_INVALIDOS)('CA-66 raio $caso responde 400', async ({ raio }, { skip }) => {
    skip('pendente: CA-66');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const resposta = await pedirLista(amb, { ponto: BASE, raio });
    // Assert
    esperarRecusa(resposta, CODIGO.invalido);
  });

  test('CA-66 raio sem ponto responde 400', async ({ skip }) => {
    skip('pendente: CA-66');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const resposta = await pedirLista(amb, { raio: 10 });
    // Assert
    esperarRecusa(resposta, CODIGO.invalido);
  });

  test.for(PONTOS_INVALIDOS)('CA-66 ponto com $caso responde 400, na lista e no detalhe', async ({ ponto }, { skip }) => {
    skip('pendente: CA-66');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(anuncioEm(BASE));
    // Act
    const respostas = [
      await pedirLista(amb, { ponto, raio: 10 }),
      await pedirLista(amb, { ponto }),
      await pedirDetalhe(amb, id, ponto),
    ];
    // Assert
    for (const resposta of respostas) esperarRecusa(resposta, CODIGO.invalido);
  });

  test('CA-66 ponto fora do Brasil responde 400 com código próprio', async ({ skip }) => {
    skip('pendente: CA-66');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(anuncioEm(BASE));
    // Act
    const respostas = [
      await pedirLista(amb, { ponto: LISBOA, raio: 10 }),
      await pedirLista(amb, { ponto: LISBOA }),
      await pedirDetalhe(amb, id, LISBOA),
    ];
    // Assert
    for (const resposta of respostas) esperarRecusa(resposta, CODIGO.foraDoBrasil);
  });
});

/** Cai em `BASE` depois de arredondado; sem arredondar, fica a 1,6 km de dois passos a leste, e não a 2,17. */
const COM_MUITAS_CASAS = { latitude: -12.9951234, longitude: -39.9951234 };

describe('CA-70 o ponto recebido é arredondado e não fica em lugar nenhum', () => {
  test('CA-70 a busca e a distância usam o ponto arredondado', async ({ skip }) => {
    skip('pendente: CA-70');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(anuncioEm(deslocar(BASE, 0, 2)));
    // Act
    const filtrada = await listar(amb, { ponto: COM_MUITAS_CASAS, raio: 2 });
    const detalhe = await detalhar(amb, id, COM_MUITAS_CASAS);
    // Assert
    expect(filtrada.itens).toEqual([]);
    expect(detalhe.distancia).toEqual(DISTANCIA.km(2));
  });

  test('CA-70 RNF-24 o ponto e os parâmetros não aparecem nos logs nem no banco', async ({ skip }) => {
    skip('pendente: CA-70');
    // Arrange
    const cenario = await cenarioDeCep();
    const id = await cenario.inserirAnuncio(anuncioEm(deslocar(BASE, 0, 2), { origemDoPonto: 'cep' }));
    cenario.limparLogs();
    // Act: sucesso, recusas e banco fora.
    await listar(cenario, { ponto: COM_MUITAS_CASAS, raio: 10 });
    await detalhar(cenario, id, COM_MUITAS_CASAS);
    await pedirLista(cenario, { ponto: COM_MUITAS_CASAS, raio: 3 });
    await pedirLista(cenario, { ponto: { latitude: 38.7251234, longitude: -9.1451234 }, raio: 10 });
    await cenario.derrubarBanco();
    await pedirLista(cenario, { ponto: COM_MUITAS_CASAS, raio: 10 });
    await cenario.restaurarBanco();
    // Assert
    const lugares = [await cenario.despejarBanco(), ...cenario.lerLogs()].join('\n');
    expect(cenario.lerLogs().length).toBeGreaterThan(0);
    for (const trecho of ['12.9951', '39.9951', '38.7251', 'latitude', 'longitude', 'raio=']) {
      expect(lugares).not.toContain(trecho);
    }
  });
});

/** Distâncias conhecidas, pela mesma fonte de `suporte/busca.ts`. */
const DISTANCIAS = [
  { caso: 'no próprio ponto', ponto: BASE, passos: [0, 0], esperada: DISTANCIA.abaixoDe2Km },
  { caso: 'a 1,09 km', ponto: BASE, passos: [0, 1], esperada: DISTANCIA.abaixoDe2Km },
  { caso: 'a 1,93 km', ponto: { latitude: -30, longitude: -51.2 }, passos: [0, 2], esperada: DISTANCIA.abaixoDe2Km },
  { caso: 'a 2,05 km', ponto: { latitude: -23, longitude: -46.6 }, passos: [0, 2], esperada: DISTANCIA.km(2) },
  { caso: 'a 4,93 km', ponto: BASE, passos: [4, 2], esperada: DISTANCIA.km(5) },
  { caso: 'a 9,76 km (inteiro mais próximo)', ponto: BASE, passos: [0, 9], esperada: DISTANCIA.km(10) },
  { caso: 'a 24,34 km', ponto: BASE, passos: [22, 0], esperada: DISTANCIA.km(24) },
  { caso: 'a 50,99 km', ponto: BASE, passos: [0, 47], esperada: DISTANCIA.km(51) },
];

/** O que as leituras públicas devolvem hoje para o anúncio de `anuncioEm`. */
const CAMPOS_DO_ITEM = ['bairro', 'cidade', 'dataDoOcorrido', 'especie', 'fotoPrincipal', 'id', 'publicadoEm', 'tipo', 'titulo', 'uf'];
const CAMPOS_DO_DETALHE = ['bairro', 'cidade', 'dataDoOcorrido', 'descricao', 'especie', 'fotos', 'id', 'publicadoEm', 'tipo', 'titulo', 'uf'];

describe('CA-71 distância aproximada', () => {
  test.for(DISTANCIAS)('CA-71 anúncio $caso, na lista e no detalhe', async ({ ponto, passos, esperada }, { skip }) => {
    skip('pendente: CA-71');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(anuncioEm(deslocar(ponto, passos[0]!, passos[1]!)));
    // Act: ponto sem raio.
    const lista = await listar(amb, { ponto });
    const detalhe = await detalhar(amb, id, ponto);
    // Assert
    expect(lista.itens[0]?.distancia).toEqual(esperada);
    expect(detalhe.distancia).toEqual(esperada);
  });

  test('CA-71 a distância é comparada com o raio antes de arredondar', async ({ skip }) => {
    skip('pendente: CA-71');
    // Arrange: a 2,05 km, que se mostra como 2.
    const amb = await ambienteLimpo();
    const ponto = { latitude: -23, longitude: -46.6 };
    await amb.inserirAnuncio(anuncioEm(deslocar(ponto, 0, 2)));
    // Act
    const filtrada = await listar(amb, { ponto, raio: 2 });
    // Assert
    expect(filtrada.itens).toEqual([]);
  });

  test('CA-71 ponto sem raio não filtra e traz a distância de cada item, na ordem de publicação', async ({ skip }) => {
    skip('pendente: CA-71');
    // Arrange: o mais recente está a mais de 1000 km.
    const amb = await ambienteLimpo();
    const esperados = await gravarEm(amb, [
      [{ latitude: -23.55, longitude: -46.63 }, 0],
      [BASE, 1],
    ]);
    // Act
    const pagina = await listar(amb, { ponto: BASE });
    // Assert
    expect(ids(pagina)).toEqual(esperados);
    expect(pagina.itens[0]?.distancia).toMatchObject({ forma: 'quilometros' });
    expect(pagina.itens[1]?.distancia).toEqual(DISTANCIA.abaixoDe2Km);
  });

  test('CA-71 origem cidade mostra o centro da cidade no lugar da distância', async ({ skip }) => {
    skip('pendente: CA-71');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(anuncioEm(deslocar(BASE, 0, 3), { origemDoPonto: 'cidade' }));
    // Act
    const lista = await listar(amb, { ponto: BASE, raio: 10 });
    const detalhe = await detalhar(amb, id, BASE);
    // Assert: sem número.
    expect(lista.itens[0]?.distancia).toEqual(DISTANCIA.centroDaCidade);
    expect(detalhe.distancia).toEqual(DISTANCIA.centroDaCidade);
  });

  test.for(['aparelho', 'cep', 'cidade'] as NonNullable<NovoAnuncio['origemDoPonto']>[])(
    'CA-71 sem ponto, a resposta do anúncio de origem %s é a de hoje',
    async (origemDoPonto, { skip }) => {
      skip('pendente: CA-71');
      // Arrange
      const amb = await ambienteLimpo();
      const id = await amb.inserirAnuncio(anuncioEm(BASE, { origemDoPonto }));
      // Act
      const lista = await listar(amb);
      const detalhe = await detalhar(amb, id);
      // Assert
      expect(Object.keys(lista.itens[0]!).sort()).toEqual(CAMPOS_DO_ITEM);
      expect(Object.keys(detalhe).sort()).toEqual(CAMPOS_DO_DETALHE);
    },
  );

  test.for(['aparelho', 'cep', 'cidade'] as NonNullable<NovoAnuncio['origemDoPonto']>[])(
    'CA-71 com ponto, o anúncio de origem %s não leva coordenada, metros nem a origem',
    async (origemDoPonto, { skip }) => {
      skip('pendente: CA-71');
      // Arrange: a 24,34 km do ponto.
      const amb = await ambienteLimpo();
      const id = await amb.inserirAnuncio(anuncioEm(deslocar(BASE, 22, 0), { origemDoPonto }));
      // Act
      const respostas = [await pedirLista(amb, { ponto: BASE, raio: 50 }), await pedirDetalhe(amb, id, BASE)];
      // Assert
      for (const resposta of respostas) {
        expect(resposta.status).toBe(200);
        expect(resposta.texto).toContain(CAMPO_DA_DISTANCIA);
        expect(resposta.texto).not.toMatch(CHAVE_DE_COORDENADA);
        expect(resposta.texto).not.toMatch(/-12\.78|-40\.0|2433\d|E6100000/);
      }
    },
  );

  test.for([...ESTADOS_NAO_ATIVOS, 'inexistente' as const])(
    'CA-71 anúncio %s, com ponto, responde 404 como hoje',
    async (estado, { skip }) => {
      skip('pendente: CA-71');
      // Arrange
      const amb = await ambienteLimpo();
      const id = estado === 'inexistente' ? ID_INEXISTENTE : await amb.inserirAnuncio(anuncioEm(BASE, { estado }));
      // Act
      const resposta = await pedirDetalhe(amb, id, BASE);
      // Assert
      expect(resposta.status).toBe(404);
      expect(resposta.texto).not.toContain(CAMPO_DA_DISTANCIA);
    },
  );
});

describe('CA-72 raio sem anúncios', () => {
  test.for(RAIOS)('CA-72 raio de %i km sem anúncios devolve lista vazia, sem cursor', async (raio, { skip }) => {
    skip('pendente: CA-72');
    // Arrange: o único anúncio está a mais de 1000 km; o raio não aumenta sozinho.
    const amb = await ambienteLimpo();
    await amb.inserirAnuncio(anuncioEm({ latitude: -23.55, longitude: -46.63 }));
    // Act
    const pagina = await listar(amb, { ponto: BASE, raio });
    // Assert
    expect(pagina.itens).toEqual([]);
    expect(pagina).not.toHaveProperty('proximoCursor');
  });
});
