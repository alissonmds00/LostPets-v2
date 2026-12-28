// Publicar e editar por CEP ou cidade (CA-54 a CA-57, CA-59 a CA-61, CA-63).
// Para ativar um teste, complete o harness em `suporte/cep.ts` e apague a linha `skip('pendente: CA-xx')`.
import { aproximar, type Ponto } from '@lost-pets/contracts';
import { describe, expect, test } from 'vitest';
import {
  CENTROS,
  cenarioDeCep,
  CEP_DESCONHECIDO,
  CEP_SO_DO_VIACEP,
  CEPS,
  CODIGO,
  consultarCep,
  envioPeloCep,
  pelaCidade,
  peloAparelho,
  peloCep,
  type CenarioDeCep,
} from '../suporte/cep.js';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  anunciosDe,
  edicaoDe,
  esperarCamposRecusados,
  esperarNadaGravado,
  novoEnvio,
  PONTO_EXATO,
  publicar,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';

async function preparar() {
  const cenario = await cenarioDeCep();
  const { aparelho } = await usuarioComAceite(cenario);
  return { cenario, aparelho };
}

/** O anúncio ficou com a cidade, a UF, o ponto arredondado e a origem esperados. */
async function esperarLocal(
  cenario: CenarioDeCep,
  id: string,
  local: { uf: string; cidade: string; ponto: Ponto; origem: 'aparelho' | 'cep' | 'cidade' },
) {
  const anuncios = await cenario.lerAnuncios();
  expect(anuncios.find((anuncio) => anuncio.id === id)).toMatchObject({ uf: local.uf, cidade: local.cidade });
  const esperado = aproximar(local.ponto);
  const gravado = await cenario.lerPonto(id);
  expect(gravado.latitude).toBeCloseTo(esperado.latitude, 6);
  expect(gravado.longitude).toBeCloseTo(esperado.longitude, 6);
  expect(await cenario.lerOrigem(id)).toBe(local.origem);
}

/** Publica pelo aparelho e troca o local na edição. */
async function editarOLocal(aparelho: Aparelho, local: Record<string, unknown>) {
  const id = await publicar(aparelho, await novoEnvio(peloAparelho()));
  const resposta = await anunciosDe(aparelho).editar(id, await edicaoDe(aparelho, id, local));
  return { id, resposta };
}

const PELO_CEP_DE_SALVADOR = { uf: 'BA', cidade: 'Salvador', ponto: CEPS.salvador, origem: 'cep' } as const;
const NO_CENTRO_DE_SAO_PAULO = { uf: 'SP', cidade: 'São Paulo', ponto: CENTROS.saoPaulo, origem: 'cidade' } as const;

/** O ponto de outro lugar, para mandar junto do que o servidor deve ignorar. */
const OUTRO_PONTO = { latitude: -23.5505199, longitude: -46.6333094, margemEmMetros: 40 };

const ENVIOS_PELO_CEP = [
  { caso: 'só o CEP', dados: peloCep(CEPS.salvador.cep) },
  { caso: 'CEP com hífen e espaços', dados: peloCep('  40020-000 ') },
  {
    caso: 'outra cidade e outro ponto junto',
    dados: { localizacao: { origem: 'cep', cep: CEPS.salvador.cep, ...OUTRO_PONTO }, uf: 'SP', cidade: 'São Paulo' },
  },
  {
    caso: 'uma cidade inexistente junto',
    dados: { ...peloCep(CEPS.salvador.cep), uf: 'BA', cidade: 'Cidade Inventada' },
  },
];

describe('CA-54 com origem cep, a cidade e o ponto são os da tabela', () => {
  test.for(ENVIOS_PELO_CEP)('CA-54 publicar mandando $caso', async ({ dados }, { skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const id = await publicar(aparelho, await novoEnvio(dados));
    // Assert
    await esperarLocal(cenario, id, PELO_CEP_DE_SALVADOR);
  });

  test.for(ENVIOS_PELO_CEP)('CA-54 editar mandando $caso', async ({ dados }, { skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const { id, resposta } = await editarOLocal(aparelho, dados);
    // Assert
    esperarSucesso(resposta);
    await esperarLocal(cenario, id, PELO_CEP_DE_SALVADOR);
  });

  test('CA-54 o bairro continua obrigatório', async ({ skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ ...peloCep(CEPS.salvador.cep), bairro: '' }));
    // Assert
    esperarCamposRecusados(resposta, 'bairro');
    await esperarNadaGravado(cenario);
  });

  test('CA-54 repetir o mesmo envio não duplica', async ({ skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const { cenario, aparelho } = await preparar();
    const envio = await envioPeloCep();
    // Act
    const primeiro = await publicar(aparelho, envio);
    const segundo = await publicar(aparelho, envio);
    // Assert
    expect(segundo).toBe(primeiro);
    expect(await cenario.lerAnuncios()).toHaveLength(1);
  });
});

const CEPS_RECUSADOS = [
  { caso: 'CEP fora da tabela', cep: CEP_DESCONHECIDO, status: 422 },
  { caso: 'CEP que só o ViaCEP conhece', cep: CEP_SO_DO_VIACEP, status: 422 },
  { caso: 'CEP de 7 dígitos', cep: '4002000', status: 400 },
  { caso: 'CEP com letras', cep: '40020-abc', status: 400 },
];

const SEM_DADOS_DA_ORIGEM = [
  { caso: 'origem ausente', localizacao: PONTO_EXATO },
  { caso: 'origem desconhecida', localizacao: { origem: 'mapa', ...PONTO_EXATO } },
  { caso: 'origem cep sem CEP', localizacao: { origem: 'cep' } },
  { caso: 'origem aparelho sem ponto', localizacao: { origem: 'aparelho' } },
];

describe('CA-55 sem um CEP da tabela ou sem os dados da origem, nada é gravado', () => {
  test.for(CEPS_RECUSADOS)('CA-55 publicar com $caso responde $status', async ({ cep, status }, { skip }) => {
    skip('pendente: CA-55');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await envioPeloCep(cep));
    // Assert
    expect(resposta.status).toBe(status);
    if (status === 422) expect(resposta.json<CorpoDeRecusa>().codigo).toBe(CODIGO.foraDaTabela);
    await esperarNadaGravado(cenario);
  });

  test.for(CEPS_RECUSADOS)('CA-55 editar com $caso responde $status, sem efeito', async ({ cep, status }, { skip }) => {
    skip('pendente: CA-55');
    // Arrange
    const { cenario, aparelho } = await preparar();
    const id = await publicar(aparelho, await novoEnvio(peloAparelho()));
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, await edicaoDe(aparelho, id, peloCep(cep)));
    // Assert
    expect(resposta.status).toBe(status);
    expect(await cenario.despejarAnuncios()).toBe(antes);
  });

  test.for(SEM_DADOS_DA_ORIGEM)('CA-55 CA-60 $caso responde 400', async ({ caso, localizacao }, { skip }) => {
    if (caso === 'origem cep sem CEP') skip('pendente: CA-55');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ localizacao }));
    // Assert
    expect(resposta.status).toBe(400);
    await esperarNadaGravado(cenario);
  });
});

const ENVIOS_PELA_CIDADE = [
  { caso: 'sem ponto', dados: pelaCidade('SP', 'São Paulo') },
  {
    caso: 'com um ponto junto',
    dados: { ...pelaCidade('SP', 'São Paulo'), localizacao: { origem: 'cidade', ...PONTO_EXATO } },
  },
];

const CIDADES_RECUSADAS = [
  { caso: 'cidade fora da lista', uf: 'BA', cidade: 'Cidade Inventada' },
  { caso: 'cidade de outra UF', uf: 'BA', cidade: 'São Paulo' },
];

describe('CA-56 com origem cidade, o ponto é o centro da cidade', () => {
  test.for(ENVIOS_PELA_CIDADE)('CA-56 publicar $caso', async ({ dados }, { skip }) => {
    skip('pendente: CA-56');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const id = await publicar(aparelho, await novoEnvio(dados));
    // Assert
    await esperarLocal(cenario, id, NO_CENTRO_DE_SAO_PAULO);
  });

  test.for(ENVIOS_PELA_CIDADE)('CA-56 editar $caso', async ({ dados }, { skip }) => {
    skip('pendente: CA-56');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const { id, resposta } = await editarOLocal(aparelho, dados);
    // Assert
    esperarSucesso(resposta);
    await esperarLocal(cenario, id, NO_CENTRO_DE_SAO_PAULO);
  });

  test.for(CIDADES_RECUSADAS)('CA-56 recusa $caso', async ({ uf, cidade }, { skip }) => {
    skip('pendente: CA-56');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio(pelaCidade(uf, cidade)));
    // Assert
    esperarCamposRecusados(resposta, 'cidade');
    await esperarNadaGravado(cenario);
  });
});

describe('CA-57 a publicação segue com o ViaCEP fora do ar', () => {
  test('CA-57 publicar pelo CEP depois de uma consulta sem rua nem bairro', async ({ skip }) => {
    skip('pendente: CA-57');
    // Arrange
    const { cenario, aparelho } = await preparar();
    cenario.viaCep.usar('fora');
    esperarSucesso(await consultarCep(aparelho, CEPS.salvador.cep));
    // Act
    const id = await publicar(aparelho, await envioPeloCep());
    // Assert
    await esperarLocal(cenario, id, PELO_CEP_DE_SALVADOR);
  });
});

describe('CA-59 o CEP informado não fica guardado nem registrado', () => {
  test('CA-59 publicar, editar e as recusas não deixam o CEP no banco, em log, na auditoria nem em resposta', async ({ skip }) => {
    skip('pendente: CA-59');
    // Arrange
    const { cenario, aparelho } = await preparar();
    cenario.limparLogs();
    // Act: sucesso ao publicar e editar, recusa por outro campo, 422 e armazenamento fora.
    const publicado = await anunciosDe(aparelho).publicar(await envioPeloCep());
    esperarSucesso(publicado);
    const { id } = publicado.json<{ id: string }>();
    const editado = await anunciosDe(aparelho).editar(
      id,
      await edicaoDe(aparelho, id, peloCep(CEPS.divisaDeLauro.cep)),
    );
    esperarSucesso(editado);
    const recusas = [
      await anunciosDe(aparelho).publicar(await novoEnvio({ ...peloCep(CEPS.saoPaulo.cep), titulo: 'ab' })),
      await anunciosDe(aparelho).publicar(await envioPeloCep(CEP_DESCONHECIDO)),
    ];
    await cenario.derrubarArmazenamento();
    recusas.push(await anunciosDe(aparelho).publicar(await envioPeloCep(CEPS.divisaDeSalvador.cep)));
    await cenario.restaurarArmazenamento();
    // Assert
    const respostas = [
      publicado,
      editado,
      ...recusas,
      await anunciosDe(aparelho).verOProprioAnuncio(id),
      await cenario.get('/anuncios'),
      await cenario.get(`/anuncios/${id}`),
    ];
    const lugares = [
      await cenario.despejarBanco(),
      ...respostas.map(({ texto }) => texto),
      ...cenario.lerLogs(),
    ].join('\n');
    const informados = [
      CEPS.salvador.cep,
      CEPS.divisaDeLauro.cep,
      CEPS.saoPaulo.cep,
      CEP_DESCONHECIDO,
      CEPS.divisaDeSalvador.cep,
    ];
    for (const cep of informados) {
      expect(lugares).not.toContain(cep);
      expect(lugares).not.toContain(`${cep.slice(0, 5)}-${cep.slice(5)}`);
    }
  });
});

const CAMINHOS = [
  { origem: 'aparelho', dados: peloAparelho() },
  { origem: 'cep', dados: peloCep(CEPS.salvador.cep) },
  { origem: 'cidade', dados: pelaCidade('BA', 'Salvador') },
] as const;

describe('CA-60 a origem do ponto é a do caminho usado', () => {
  test.for(CAMINHOS)('CA-60 publicar e trocar o local gravam $origem, que o dono vê e o público não', async ({ origem, dados }, { skip }) => {
    if (origem !== 'aparelho') skip('pendente: CA-60');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const publicado = await publicar(aparelho, await novoEnvio(dados));
    const { id: editado, resposta } = await editarOLocal(aparelho, dados);
    // Assert
    esperarSucesso(resposta);
    for (const id of [publicado, editado]) {
      expect(await cenario.lerOrigem(id)).toBe(origem);
      expect((await anunciosDe(aparelho).verOProprioAnuncio(id)).json()).toMatchObject({ origemDoPonto: origem });
    }
    for (const { texto } of [await cenario.get('/anuncios'), await cenario.get(`/anuncios/${publicado}`)]) {
      expect(texto).not.toMatch(/origem/i);
    }
  });

  test.for(CAMINHOS)('CA-60 editar sem trocar o local mantém ponto, cidade e origem $origem', async ({ origem, dados }, { skip }) => {
    skip('pendente: CA-60');
    // Arrange
    const { cenario, aparelho } = await preparar();
    const id = await publicar(aparelho, await novoEnvio(dados));
    const [antes] = await cenario.lerAnuncios();
    const ponto = await cenario.lerPonto(id);
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, await edicaoDe(aparelho, id, { bairro: 'Barra' }));
    // Assert
    esperarSucesso(resposta);
    expect(await cenario.lerPonto(id)).toEqual(ponto);
    expect(await cenario.lerOrigem(id)).toBe(origem);
    expect(await cenario.lerAnuncios()).toMatchObject([{ uf: antes!.uf, cidade: antes!.cidade, bairro: 'Barra' }]);
  });
  test.for(CAMINHOS)('CA-60 editar sem trocar o local ignora outra UF e cidade enviadas, na origem $origem', async ({ origem, dados }, { skip }) => {
    skip('pendente: CA-60');
    // Arrange
    const { cenario, aparelho } = await preparar();
    const id = await publicar(aparelho, await novoEnvio(dados));
    const [antes] = await cenario.lerAnuncios();
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, await edicaoDe(aparelho, id, { uf: 'SP', cidade: 'Campinas' }));
    // Assert: só "Trocar a localização" muda a cidade.
    esperarSucesso(resposta);
    expect(await cenario.lerOrigem(id)).toBe(origem);
    expect(await cenario.lerAnuncios()).toMatchObject([{ uf: antes!.uf, cidade: antes!.cidade }]);
  });
});

describe('CA-61 a cidade do aparelho pode ser diferente da sugerida', () => {
  test('CA-61 aceita o ponto em Salvador com a cidade São Paulo', async () => {
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const id = await publicar(aparelho, await novoEnvio(peloAparelho('SP', 'São Paulo')));
    // Assert
    await esperarLocal(cenario, id, { uf: 'SP', cidade: 'São Paulo', ponto: PONTO_EXATO, origem: 'aparelho' });
  });
});

describe('CA-63 Fernando de Noronha é aceito', () => {
  test('CA-63 publicar com o CEP de Fernando de Noronha', async ({ skip }) => {
    skip('pendente: CA-63');
    // Arrange
    const { cenario, aparelho } = await preparar();
    // Act
    const id = await publicar(aparelho, await envioPeloCep(CEPS.noronha.cep));
    // Assert
    await esperarLocal(cenario, id, { uf: 'PE', cidade: 'Fernando de Noronha', ponto: CEPS.noronha, origem: 'cep' });
  });
});
