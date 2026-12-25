// Publicar: CA-37 (nasce Ativo), CA-38 (quem pode) e CA-39 (validação).
// Para ativar um teste, complete o que ele usa em `suporte/publicacao.ts` e apague a linha
// `skip('pendente: CA-xx')`.
import { detalheDoAnuncioSchema, type PaginaDeAnuncios, type Tipo } from '@lost-pets/contracts';
import { describe, expect, test } from 'vitest';
import { diaEmSaoPaulo } from '../suporte/ambiente.js';
import {
  esperarSucesso,
  usuarioComAceite,
  usuarioSemAceite,
  type Aparelho,
} from '../suporte/identidade.js';
import {
  anunciosDe,
  cenarioDePublicacao,
  esperarCamposRecusados,
  esperarNadaGravado,
  novoEnvio,
  novosDados,
  publicar,
  somarDias,
  umAnoAntes,
  type CorpoDeRecusa,
  type DadosDoAnuncio,
} from '../suporte/publicacao.js';

const TIPOS: Tipo[] = ['perdido', 'encontrado', 'doacao'];
const ID_QUALQUER = '01900000-0000-7000-8000-000000000000';

describe('CA-37 o anúncio nasce Ativo e aparece na lista e no detalhe', () => {
  test.for(TIPOS)('CA-37 publicar um anúncio de %s', async (tipo) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const envio = await novoEnvio({ tipo });
    // Act
    const id = await publicar(aparelho, envio);
    // Assert
    expect(await cenario.lerAnuncios()).toMatchObject([{ id, tipo, estado: 'ativo', conta_id: conta.id }]);
    const lista = (await cenario.get('/anuncios')).json<PaginaDeAnuncios>();
    expect(lista.itens.map((item) => item.id)).toEqual([id]);
    const detalhe = await cenario.get(`/anuncios/${id}`);
    expect(detalhe.status).toBe(200);
    const { titulo, descricao, bairro, cidade, uf } = envio.dados;
    expect(detalhe.json()).toMatchObject({ id, tipo, titulo, descricao, bairro, cidade, uf });
    // As leituras públicas não dizem quem é o anunciante.
    expect(() => detalheDoAnuncioSchema.strict().parse(detalhe.json())).not.toThrow();
    expect(detalhe.texto).not.toContain(conta.id);
  });

  test('CA-37 sem os campos opcionais, publica e eles não aparecem no detalhe', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act: `novosDados` não traz nome, sexo, porte, cor nem ponto de referência.
    const id = await publicar(aparelho);
    // Assert
    const detalhe = (await cenario.get(`/anuncios/${id}`)).json<Record<string, unknown>>();
    for (const campo of ['nome', 'sexo', 'porte', 'cor', 'pontoDeReferencia']) {
      expect(detalhe).not.toHaveProperty(campo);
    }
  });

  test('CA-37 estado, conta, data de publicação ou identificador no envio não têm efeito', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const outra = await usuarioComAceite(cenario);
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const antes = Date.now();
    const forjado = { id: ID_QUALQUER, estado: 'suspenso', contaId: outra.conta.id, publicadoEm: '2001-01-01T00:00:00Z' };
    // Act
    const id = await publicar(aparelho, await novoEnvio(forjado));
    // Assert
    expect(id).not.toBe(ID_QUALQUER);
    const [gravado] = await cenario.lerAnuncios();
    expect(gravado).toMatchObject({ estado: 'ativo', conta_id: conta.id });
    expect(Date.parse(gravado!.publicado_em)).toBeGreaterThanOrEqual(antes - 1_000);
  });
});

/** `ativa` marca as operações que já existem; as outras são de tickets seguintes. */
const PROTEGIDAS = [
  { nome: 'consultar a permissão', ativa: false, pedir: (a: Aparelho) => anunciosDe(a).consultarPermissao() },
  { nome: 'publicar', ativa: true, pedir: async (a: Aparelho) => anunciosDe(a).publicar(await novoEnvio()) },
  {
    nome: 'ver o próprio anúncio',
    ativa: false,
    pedir: (a: Aparelho) => anunciosDe(a).verOProprioAnuncio(ID_QUALQUER),
  },
  {
    nome: 'editar',
    ativa: false,
    pedir: async (a: Aparelho) => anunciosDe(a).editar(ID_QUALQUER, await novoEnvio()),
  },
];

describe('CA-38 só quem tem sessão e o aceite atual publica ou edita', () => {
  test.for(PROTEGIDAS)('CA-38 $nome sem sessão responde 401, sem efeito', async (caso, { skip }) => {
    if (!caso.ativa) skip('pendente: CA-38');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const resposta = await caso.pedir(cenario.aparelho());
    // Assert
    expect(resposta.status).toBe(401);
    await esperarNadaGravado(cenario);
  });

  test.for(PROTEGIDAS)('CA-38 $nome sem o aceite atual responde 403, sem efeito', async (caso, { skip }) => {
    if (!caso.ativa) skip('pendente: CA-38');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioSemAceite(cenario);
    // Act
    const resposta = await caso.pedir(aparelho);
    // Assert: o código leva aos termos, e não a Entrar.
    expect(resposta.status).toBe(403);
    const semSessao = await caso.pedir(cenario.aparelho());
    expect(resposta.json<CorpoDeRecusa>().codigo).not.toBe(semSessao.json<CorpoDeRecusa>().codigo);
    await esperarNadaGravado(cenario);
  });

  test('CA-38 publicar ou editar a partir de outro site é recusado, sem efeito', async ({ skip }) => {
    skip('pendente: CA-38');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const antes = await cenario.despejarAnuncios();
    const arquivos = await cenario.listarArquivos();
    const deFora = aparelho.copiar({ origem: 'https://outro.test' });
    // Act
    const respostas = [
      await anunciosDe(deFora).publicar(await novoEnvio()),
      await anunciosDe(deFora).editar(id, await novoEnvio({ titulo: 'Título trocado de fora' })),
    ];
    // Assert
    for (const resposta of respostas) expect(resposta.status).toBe(403);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await cenario.listarArquivos()).toEqual(arquivos);
  });
});

/** Campos obrigatórios, com o nome que a recusa cita. */
const OBRIGATORIOS = [
  'tipo',
  'especie',
  'titulo',
  'descricao',
  'bairro',
  'cidade',
  'uf',
  'localizacao',
  'contato',
  'dataDoOcorrido',
];

/** Tamanhos sem contar os espaços nas pontas. `minimo` 0 é campo opcional. */
const TAMANHOS = [
  { campo: 'titulo', minimo: 5, maximo: 80 },
  { campo: 'descricao', minimo: 10, maximo: 1000 },
  { campo: 'bairro', minimo: 1, maximo: 80 },
  { campo: 'pontoDeReferencia', minimo: 0, maximo: 120 },
  { campo: 'nome', minimo: 0, maximo: 60 },
  { campo: 'cor', minimo: 0, maximo: 60 },
  { campo: 'contato.nome', minimo: 2, maximo: 60 },
];

function comCampo(campo: string, valor: string): Record<string, unknown> {
  if (campo === 'contato.nome') return { contato: { ...novosDados().contato, nome: valor } };
  return { [campo]: valor };
}

const ACEITOS = TAMANHOS.flatMap(({ campo, minimo, maximo }) =>
  [minimo, maximo].filter((tamanho) => tamanho > 0).map((tamanho) => ({ campo, tamanho })),
);
const RECUSADOS = TAMANHOS.flatMap(({ campo, minimo, maximo }) => [
  { campo, caso: `${maximo + 1} caracteres`, valor: 'z'.repeat(maximo + 1) },
  ...(minimo > 1 ? [{ campo, caso: `${minimo - 1} caracteres`, valor: 'z'.repeat(minimo - 1) }] : []),
  ...(minimo > 0 ? [{ campo, caso: 'só espaços', valor: ' '.repeat(minimo + 2) }] : []),
]);

describe('CA-39 campo ausente ou inválido: nada é gravado, e a resposta diz quais', () => {
  test.for(OBRIGATORIOS)('CA-39 sem %s', async (campo, { skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ [campo]: undefined }));
    // Assert
    esperarCamposRecusados(resposta, campo);
    await esperarNadaGravado(cenario);
  });

  test('CA-39 sem fotos e sem a chave do envio', async ({ skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const semFotos = await anunciosDe(aparelho).publicar(await novoEnvio({}, { fotos: [] }));
    const semChave = await anunciosDe(aparelho).publicar(await novoEnvio({}, { chave: undefined }));
    // Assert
    esperarCamposRecusados(semFotos, 'fotos');
    esperarCamposRecusados(semChave, 'chave');
    await esperarNadaGravado(cenario);
  });

  test.for(['tipo', 'especie', 'sexo', 'porte'])('CA-39 %s fora das opções', async (campo, { skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ [campo]: 'dragao' }));
    // Assert: diz o campo, sem repetir o valor.
    esperarCamposRecusados(resposta, campo);
    expect(resposta.texto).not.toContain('dragao');
    await esperarNadaGravado(cenario);
  });

  test.for(ACEITOS)('CA-39 aceita $campo com $tamanho caracteres e espaços nas pontas', async (caso, { skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(
      await novoEnvio(comCampo(caso.campo, `  ${'a'.repeat(caso.tamanho)}  `)),
    );
    // Assert
    esperarSucesso(resposta);
  });

  test.for(RECUSADOS)('CA-39 recusa $campo com $caso', async (caso, { skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio(comCampo(caso.campo, caso.valor)));
    // Assert
    esperarCamposRecusados(resposta, caso.campo);
    expect(resposta.texto).not.toContain('zzzz');
    await esperarNadaGravado(cenario);
  });

  test('CA-39 vários campos errados vêm todos na mesma resposta', async ({ skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(
      await novoEnvio({ titulo: 'ab', descricao: 'curta', bairro: '' }),
    );
    // Assert
    esperarCamposRecusados(resposta, 'titulo', 'descricao', 'bairro');
    await esperarNadaGravado(cenario);
  });

  test('CA-39 Doação com data do ocorrido é recusada', async ({ skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio({ tipo: 'doacao', dataDoOcorrido: diaEmSaoPaulo(new Date()) });
    // Act
    const resposta = await anunciosDe(aparelho).publicar(envio);
    // Assert
    esperarCamposRecusados(resposta, 'dataDoOcorrido');
    await esperarNadaGravado(cenario);
  });

  // As datas são relativas ao dia de Brasília do relógio da API.
  const DATAS = [
    { caso: 'de hoje', aceita: true, de: (hoje: string) => hoje },
    { caso: 'de amanhã', aceita: false, de: (hoje: string) => somarDias(hoje, 1) },
    { caso: 'de um ano atrás', aceita: true, de: (hoje: string) => umAnoAntes(hoje) },
    { caso: 'de um ano e um dia atrás', aceita: false, de: (hoje: string) => somarDias(umAnoAntes(hoje), -1) },
    { caso: 'que não existe', aceita: false, de: () => '2026-02-30' },
  ];

  test.for(DATAS)('CA-39 data do ocorrido $caso', async (caso, { skip }) => {
    skip('pendente: CA-39');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const dataDoOcorrido = caso.de(diaEmSaoPaulo(new Date()));
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ dataDoOcorrido }));
    // Assert
    if (caso.aceita) {
      esperarSucesso(resposta);
    } else {
      esperarCamposRecusados(resposta, 'dataDoOcorrido');
      await esperarNadaGravado(cenario);
    }
  });

  test.for([
    { caso: '23h30', horaUtc: 2 },
    { caso: '00h30', horaUtc: 3 },
  ])('CA-39 às $caso de Brasília, o dia que vale é o de Brasília', async ({ horaUtc }, { skip }) => {
    skip('pendente: CA-39');
    // Arrange: o relógio vai à próxima ocorrência do horário.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const alvo = new Date();
    alvo.setUTCHours(horaUtc, 30, 0, 0);
    if (alvo.getTime() <= Date.now()) alvo.setUTCDate(alvo.getUTCDate() + 1);
    cenario.adiantarRelogio(alvo.getTime() - Date.now());
    const hoje = diaEmSaoPaulo(alvo);
    // Act
    const amanha = await anunciosDe(aparelho).publicar(await novoEnvio({ dataDoOcorrido: somarDias(hoje, 1) }));
    const deHoje = await anunciosDe(aparelho).publicar(await novoEnvio({ dataDoOcorrido: hoje }));
    // Assert
    esperarCamposRecusados(amanha, 'dataDoOcorrido');
    esperarSucesso(deHoje);
  });

  test.for([
    { caso: 'cidade de outra UF', local: { cidade: 'Salvador', uf: 'SP' }, campo: 'cidade' },
    { caso: 'cidade que não existe', local: { cidade: 'Cidade Inventada', uf: 'BA' }, campo: 'cidade' },
    { caso: 'UF que não existe', local: { cidade: 'Salvador', uf: 'XX' }, campo: 'uf' },
  ] satisfies { caso: string; local: Partial<DadosDoAnuncio>; campo: string }[])(
    'CA-39 recusa $caso',
    async ({ local, campo }, { skip }) => {
      skip('pendente: CA-39');
      // Arrange
      const cenario = await cenarioDePublicacao();
      const { aparelho } = await usuarioComAceite(cenario);
      // Act
      const resposta = await anunciosDe(aparelho).publicar(await novoEnvio(local));
      // Assert
      esperarCamposRecusados(resposta, campo);
      await esperarNadaGravado(cenario);
    },
  );

  test('CA-39 a lista de cidades traz os municípios da UF', async () => {
    // Arrange: o contrato não exige sessão para listar.
    const cenario = await cenarioDePublicacao();
    const visitante = anunciosDe(cenario.aparelho());
    // Act
    const bahia = await visitante.listarCidades('BA');
    const distritoFederal = await visitante.listarCidades('DF');
    // Assert: o corpo suposto é a lista de nomes.
    expect(bahia.status).toBe(200);
    expect(bahia.json<string[]>()).toContain('Salvador');
    expect(bahia.json<string[]>()).not.toContain('São Paulo');
    expect(distritoFederal.json<string[]>()).toEqual(['Brasília']);
  });

  test.for([undefined, 'XX', 'BAHIA'])('CA-39 listar cidades com a UF %s responde 400', async (uf) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const resposta = await anunciosDe(cenario.aparelho()).listarCidades(uf);
    // Assert
    expect(resposta.status).toBe(400);
  });
});
