// Encerrar o próprio anúncio: CA-79, CA-80, CA-81 e CA-82.
// Para ativar um teste, confira os nomes em `suporte/encerramento.ts` e apague a linha `skip('pendente: CA-xx')`.
import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { describe, expect, test } from 'vitest';
import { CONTATO_SENTINELA, type Resposta } from '../suporte/ambiente.js';
import { pedirLista } from '../suporte/busca.js';
import {
  bancoAnteriorAoEncerramento,
  CAMPO_DA_DATA,
  CAMPO_DO_DESFECHO,
  CODIGO_JA_ENCERRADO,
  COLUNA,
  COMBINACOES_ACEITAS,
  encerrar,
  esperarEncerrado,
  gravarDireto,
  gravarEncerrado,
  lerEncerramento,
  pedirEncerramento,
  registrosDeEncerramento,
  type Desfecho,
} from '../suporte/encerramento.js';
import { MINUTO, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  anunciosDe,
  cenarioDePublicacao,
  edicaoDe,
  novoEnvio,
  proprioAnuncio,
  publicadoHaDias,
  publicar,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';
/** Recusa do próprio banco: dado inválido (22), restrição (23) ou gatilho (P0). */
const RECUSA_DO_BANCO = { code: expect.stringMatching(/^(22|23|P0)/) };
const AGORA = () => new Date().toISOString();

/** Um cenário com o anunciante e um anúncio dele, sem passar pela publicação. */
async function comAnuncio(parcial: Parameters<CenarioDePublicacao['inserirAnuncioDe']>[1] = {}) {
  const cenario = await cenarioDePublicacao();
  const dono = await usuarioComAceite(cenario);
  const id = await cenario.inserirAnuncioDe(dono.conta.id, parcial);
  await cenario.inserirContato(id, CONTATO_SENTINELA);
  return { cenario, ...dono, id };
}

/** Recusado sem efeito: o anúncio como estava e nenhum registro. */
async function esperarSemEfeito(cenario: CenarioDePublicacao, antes: string) {
  expect(await cenario.despejarAnuncios()).toBe(antes);
  expect(await registrosDeEncerramento(cenario)).toEqual([]);
}

function esperarRecusa(resposta: Resposta, status: number, codigo: string) {
  expect(resposta.status).toBe(status);
  expect(resposta.json<CorpoDeRecusa>().codigo).toBe(codigo);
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

describe('CA-79 o anunciante encerra o próprio anúncio', () => {
  test.for(COMBINACOES_ACEITAS.flatMap((caso) => (['ativo', 'em_analise'] as const).map((estado) => ({ ...caso, estado }))))(
    'CA-79 $tipo $estado encerrado como $desfecho fica Encerrado, com o desfecho e a data',
    async ({ tipo, estado, desfecho }, { skip }) => {
      skip('pendente: CA-79');
      // Arrange
      const { aparelho, id } = await comAnuncio({ tipo, estado });
      // Act
      const resposta = await encerrar(aparelho, id, desfecho);
      // Assert
      const encerradoEm = esperarEncerrado(resposta, desfecho);
      expect(await lerEncerramento(id)).toEqual({ estado: 'encerrado', desfecho, encerradoEm });
    },
  );

  test('CA-79 sai da lista, da busca e do detalhe, inclusive para o anunciante, sem apagar fotos nem contato', async ({ skip }) => {
    skip('pendente: CA-79');
    // Arrange: publicado pela API, com a foto no armazenamento.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const contato = await cenario.lerContato(id);
    const arquivos = await cenario.listarArquivos();
    // Act
    esperarEncerrado(await encerrar(aparelho, id, 'reencontrado'), 'reencontrado');
    // Assert
    expect((await cenario.get('/anuncios')).json<PaginaDeAnuncios>().itens).toEqual([]);
    const busca = await pedirLista(cenario, { ponto: { latitude: -12.97, longitude: -38.51 }, raio: 50 });
    expect(busca.json<PaginaDeAnuncios>().itens).toEqual([]);
    const inexistente = (await cenario.get(`/anuncios/${ID_INEXISTENTE}`)).json<CorpoDeRecusa>();
    for (const resposta of [await cenario.get(`/anuncios/${id}`), await aparelho.get(`/anuncios/${id}`)]) {
      expect(resposta.status).toBe(404);
      // Como a qualquer anúncio indisponível: não diz que foi encerrado.
      expect(resposta.json()).toEqual({ ...inexistente, codigoDaRequisicao: expect.any(String) });
    }
    expect(await cenario.lerContato(id)).toEqual(contato);
    expect(await cenario.listarArquivos()).toEqual(arquivos);
  });

  test('CA-79 a vaga do limite não volta', async ({ skip }) => {
    skip('pendente: CA-79');
    // Arrange: no limite, e o mais antigo é o que define a próxima vaga.
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const antigo = await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(10));
    for (let i = 0; i < 4; i++) await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1));
    const antes = (await anunciosDe(aparelho).consultarPermissao()).json<{ podePublicar: boolean }>();
    expect(antes.podePublicar).toBe(false);
    // Act
    esperarEncerrado(await encerrar(aparelho, antigo, 'outro'), 'outro');
    // Assert
    expect((await anunciosDe(aparelho).consultarPermissao()).json()).toEqual(antes);
    esperarRecusa(await anunciosDe(aparelho).publicar(await novoEnvio()), 409, 'limite_atingido');
  });

  test('CA-79 a data é o momento do servidor, e o que mais vier no pedido é ignorado', async ({ skip }) => {
    skip('pendente: CA-79');
    // Arrange
    const { aparelho, id } = await comAnuncio();
    const inicio = Date.now();
    // Act
    const resposta = await pedirEncerramento(aparelho, id, {
      [CAMPO_DO_DESFECHO]: 'outro',
      [CAMPO_DA_DATA]: '2020-01-01T00:00:00.000Z',
      estado: 'ativo',
    });
    // Assert: com folga para o relógio do Docker, que dá saltos.
    const encerradoEm = Date.parse(esperarEncerrado(resposta, 'outro'));
    expect(encerradoEm).toBeGreaterThanOrEqual(inicio - MINUTO);
    expect(encerradoEm).toBeLessThanOrEqual(Date.now() + MINUTO);
    expect((await lerEncerramento(id)).estado).toBe('encerrado');
  });
});

describe('CA-80 desfecho inválido é recusado pela API', () => {
  test.for([
    { caso: 'ausente', tipo: 'perdido', corpo: {} },
    { caso: 'vazio', tipo: 'perdido', corpo: { [CAMPO_DO_DESFECHO]: '' } },
    { caso: 'nulo', tipo: 'perdido', corpo: { [CAMPO_DO_DESFECHO]: null } },
    { caso: 'desconhecido', tipo: 'perdido', corpo: { [CAMPO_DO_DESFECHO]: 'vendido' } },
    { caso: 'que não é texto', tipo: 'perdido', corpo: { [CAMPO_DO_DESFECHO]: ['outro'] } },
    { caso: 'adotado em Perdido', tipo: 'perdido', corpo: { [CAMPO_DO_DESFECHO]: 'adotado' } },
    { caso: 'reencontrado em Doação', tipo: 'doacao', corpo: { [CAMPO_DO_DESFECHO]: 'reencontrado' } },
  ] as const)('CA-80 desfecho $caso: 400, sem efeito', async ({ tipo, corpo }, { skip }) => {
    skip('pendente: CA-80');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio({ tipo });
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await pedirEncerramento(aparelho, id, corpo);
    // Assert
    esperarRecusa(resposta, 400, 'requisicao_invalida');
    expect(resposta.json<CorpoDeRecusa>().campos).toContain(CAMPO_DO_DESFECHO);
    await esperarSemEfeito(cenario, antes);
  });
});

describe('CA-80 o banco também recusa', () => {
  test.for(COMBINACOES_ACEITAS)('CA-80 aceita $tipo Encerrado como $desfecho', async ({ tipo, desfecho }, { skip }) => {
    skip('pendente: CA-80');
    // Arrange: controle positivo dos testes de recusa.
    const { id } = await comAnuncio({ tipo });
    // Act
    const gravacao = gravarDireto(id, { estado: 'encerrado', desfecho, encerradoEm: AGORA() });
    // Assert
    await expect(gravacao).resolves.toBeUndefined();
  });

  const INVALIDAS = [
    { caso: 'Encerrado sem desfecho', tipo: 'perdido', estado: 'encerrado', desfecho: null, comData: true },
    { caso: 'Encerrado sem data', tipo: 'perdido', estado: 'encerrado', desfecho: 'outro', comData: false },
    { caso: 'Encerrado sem nenhum dos dois', tipo: 'perdido', estado: 'encerrado', desfecho: null, comData: false },
    { caso: 'Perdido como Adotado', tipo: 'perdido', estado: 'encerrado', desfecho: 'adotado', comData: true },
    { caso: 'Doação como Reencontrado', tipo: 'doacao', estado: 'encerrado', desfecho: 'reencontrado', comData: true },
    { caso: 'desfecho desconhecido', tipo: 'perdido', estado: 'encerrado', desfecho: 'vendido', comData: true },
    ...(['ativo', 'em_analise', 'expirado', 'suspenso'] as const).flatMap((estado) => [
      { caso: `desfecho em ${estado}`, tipo: 'perdido' as const, estado, desfecho: 'outro', comData: false },
      { caso: `data de encerramento em ${estado}`, tipo: 'perdido' as const, estado, desfecho: null, comData: true },
    ]),
  ] as const;

  test.for(INVALIDAS)('CA-80 recusa $caso', async ({ tipo, estado, desfecho, comData }, { skip }) => {
    skip('pendente: CA-80');
    // Arrange
    const { id } = await comAnuncio({ tipo });
    // Act
    const gravacao = gravarDireto(id, { estado, desfecho, encerradoEm: comData ? AGORA() : null });
    // Assert
    await expect(gravacao).rejects.toMatchObject(RECUSA_DO_BANCO);
  });

  test('CA-80 a migration dá Outro e o momento dela aos Encerrados que já existiam, e só a eles', async ({ skip }) => {
    skip('pendente: CA-80');
    // Arrange: um banco anterior à feature, com um Encerrado de cada tipo e um Expirado.
    const antigo = await bancoAnteriorAoEncerramento();
    try {
      for (const [tipo, estado] of [
        ['perdido', 'encerrado'],
        ['encontrado', 'encerrado'],
        ['doacao', 'encerrado'],
        ['perdido', 'expirado'],
      ] as const) {
        await antigo.conexao.query(
          `INSERT INTO anuncio (tipo, estado, titulo, descricao, especie, bairro, cidade, uf, localizacao_aproximada,
                                publicado_em, data_do_ocorrido, origem_do_ponto)
           VALUES ($1, $2, 'Antigo', 'Antes da feature', 'cachorro', 'Centro', 'Salvador', 'BA',
                   ST_SetSRID(ST_MakePoint(-38.51, -12.97), 4326), '2026-01-10T12:00:00Z', $3, 'aparelho')`,
          [tipo, estado, tipo === 'doacao' ? null : '2026-01-09'],
        );
      }
      // Act
      const inicio = Date.now();
      await antigo.aplicarAsDemais();
      // Assert
      const { rows } = await antigo.conexao.query<{
        estado: string;
        desfecho: Desfecho | null;
        data: Date | null;
      }>(`SELECT estado, ${COLUNA.desfecho} AS desfecho, ${COLUNA.data} AS data FROM anuncio`);
      const encerrados = rows.filter(({ estado }) => estado === 'encerrado');
      expect(encerrados).toHaveLength(3);
      for (const { desfecho, data } of encerrados) {
        expect(desfecho).toBe('outro');
        // Com folga para o relógio do Docker, que dá saltos.
        expect(data!.getTime()).toBeGreaterThanOrEqual(inicio - MINUTO);
        expect(data!.getTime()).toBeLessThanOrEqual(Date.now() + MINUTO);
      }
      expect(rows.find(({ estado }) => estado === 'expirado')).toMatchObject({ desfecho: null, data: null });
    } finally {
      await antigo.fechar();
    }
  });

  test('CA-80 nos dados de exemplo, o Bento passa a Reencontrado, mesmo com o seed repetido', async ({ skip }) => {
    skip('pendente: CA-80');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    await cenario.executarSeed();
    await cenario.executarSeed();
    // Assert
    const linhas = (await cenario.lerAnuncios()) as unknown as Record<string, unknown>[];
    expect(linhas.find(({ nome }) => nome === 'Bento')).toMatchObject({
      estado: 'encerrado',
      [COLUNA.desfecho]: 'reencontrado',
      [COLUNA.data]: expect.any(String),
    });
  });
});

describe('CA-81 quem não pode encerrar', () => {
  test.for(['expirado', 'suspenso'] as const)(
    'CA-81 o próprio anúncio %s não é encerrado, nem por administrador',
    async (estado, { skip }) => {
      skip('pendente: CA-81');
      // Arrange
      const { cenario, aparelho, conta, id } = await comAnuncio({ estado });
      await cenario.concederPapelDeAdministrador(conta.id);
      const antes = await cenario.despejarAnuncios();
      // Act
      const resposta = await encerrar(aparelho, id, 'outro');
      // Assert
      esperarRecusa(resposta, 409, 'anuncio_nao_editavel');
      await esperarSemEfeito(cenario, antes);
    },
  );

  test.for([
    { caso: 'outra conta', administrador: false },
    { caso: 'um administrador', administrador: true },
  ])('CA-81 $caso não encerra o anúncio alheio', async ({ administrador }, { skip }) => {
    skip('pendente: CA-81');
    // Arrange
    const { cenario, id } = await comAnuncio();
    const outro = await usuarioComAceite(cenario);
    if (administrador) await cenario.concederPapelDeAdministrador(outro.conta.id);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await encerrar(outro.aparelho, id, 'outro');
    // Assert
    esperarRecusa(resposta, 403, 'anuncio_de_outra_conta');
    await esperarSemEfeito(cenario, antes);
  });

  test('CA-81 anúncio que ficou sem dono não é encerrado por ninguém', async ({ skip }) => {
    skip('pendente: CA-81');
    // Arrange: sem dono, só fora do ar.
    const { cenario, conta, id } = await comAnuncio({ estado: 'expirado' });
    await cenario.apagarConta(conta.id);
    const { aparelho } = await usuarioComAceite(cenario);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await encerrar(aparelho, id, 'outro');
    // Assert
    esperarRecusa(resposta, 403, 'anuncio_de_outra_conta');
    await esperarSemEfeito(cenario, antes);
  });

  test.for([ID_INEXISTENTE, 'nao-e-um-id'])('CA-81 o anúncio %s não existe: 404', async (id, { skip }) => {
    skip('pendente: CA-81');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await encerrar(aparelho, id, 'outro');
    // Assert
    esperarRecusa(resposta, 404, 'nao_encontrado');
  });

  test.for<{
    caso: string;
    status: number;
    codigo: string;
    de: (cenario: CenarioDePublicacao, dono: Aparelho) => Promise<Aparelho>;
  }>([
    { caso: 'sem sessão', status: 401, codigo: 'sem_sessao', de: async (cenario) => cenario.aparelho() },
    {
      caso: 'sem o aceite atual',
      status: 403,
      codigo: 'falta_aceite',
      de: async (cenario, dono) => {
        await cenario.publicarNovaVersaoDosTermos();
        return dono;
      },
    },
    {
      caso: 'de outro site',
      status: 403,
      codigo: 'origem_recusada',
      de: async (_, dono) => dono.copiar({ origem: 'http://outro-site.test' }),
    },
  ])('CA-81 o pedido $caso é recusado, sem efeito', async ({ status, codigo, de }, { skip }) => {
    skip('pendente: CA-81');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    const quem = await de(cenario, aparelho);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await encerrar(quem, id, 'outro');
    // Assert
    esperarRecusa(resposta, status, codigo);
    await esperarSemEfeito(cenario, antes);
  });

  test('CA-81 o anúncio suspenso com o pedido em curso não é encerrado', async ({ skip }) => {
    skip('pendente: CA-81');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'suspenso');
    // Act: o pedido fica preso na linha, já com a suspensão a caminho.
    const pedido = encerrar(aparelho, id, 'outro');
    try {
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
    } finally {
      await confirmar();
    }
    const resposta = await pedido;
    // Assert
    esperarRecusa(resposta, 409, 'anuncio_nao_editavel');
    expect(await lerEncerramento(id)).toEqual({ estado: 'suspenso', desfecho: null, encerradoEm: null });
    expect(await registrosDeEncerramento(cenario)).toEqual([]);
  });
});

describe('CA-82 repetição e concorrência', () => {
  test('CA-82 repetir com o mesmo desfecho responde sucesso, com a mesma data e um só registro', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    const primeira = esperarEncerrado(await encerrar(aparelho, id, 'reencontrado'), 'reencontrado');
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await encerrar(aparelho, id, 'reencontrado');
    // Assert
    expect(esperarEncerrado(resposta, 'reencontrado')).toBe(primeira);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
  });

  test('CA-82 dois pedidos iguais ao mesmo tempo respondem sucesso, com uma data e um registro', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    // Act
    const respostas = await emFila(
      cenario,
      id,
      () => encerrar(aparelho, id, 'reencontrado'),
      () => encerrar(aparelho, id, 'reencontrado'),
    );
    // Assert
    const [primeira, segunda] = respostas.map((resposta) => esperarEncerrado(resposta, 'reencontrado'));
    expect(segunda).toBe(primeira);
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
  });

  test('CA-82 outro desfecho depois de encerrado é recusado, e o gravado continua à vista', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    const encerradoEm = esperarEncerrado(await encerrar(aparelho, id, 'reencontrado'), 'reencontrado');
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await encerrar(aparelho, id, 'outro');
    // Assert
    esperarRecusa(resposta, 409, CODIGO_JA_ENCERRADO);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
    expect(await proprioAnuncio(aparelho, id)).toMatchObject({
      estado: 'encerrado',
      [CAMPO_DO_DESFECHO]: 'reencontrado',
      [CAMPO_DA_DATA]: encerradoEm,
    });
  });

  test('CA-80 CA-82 já encerrado, um desfecho que o tipo não aceita é inválido (400), e não conflito', async ({ skip }) => {
    skip('pendente: CA-80');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio({ tipo: 'perdido' });
    esperarEncerrado(await encerrar(aparelho, id, 'reencontrado'), 'reencontrado');
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await encerrar(aparelho, id, 'adotado');
    // Assert
    esperarRecusa(resposta, 400, 'requisicao_invalida');
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
  });

  test('CA-82 com dois desfechos ao mesmo tempo, fica o primeiro, e o segundo é recusado', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const { cenario, aparelho, id } = await comAnuncio();
    // Act
    const [primeira, segunda] = await emFila(
      cenario,
      id,
      () => encerrar(aparelho, id, 'reencontrado'),
      () => encerrar(aparelho, id, 'outro'),
    );
    // Assert
    esperarEncerrado(primeira, 'reencontrado');
    esperarRecusa(segunda, 409, CODIGO_JA_ENCERRADO);
    expect(await lerEncerramento(id)).toMatchObject({ desfecho: 'reencontrado' });
    expect(await registrosDeEncerramento(cenario)).toHaveLength(1);
  });

  test('CA-82 a edição que chega depois do encerramento é recusada', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id, { titulo: 'Título que não pode entrar' });
    // Act
    const [encerramento, editada] = await emFila(
      cenario,
      id,
      () => encerrar(aparelho, id, 'outro'),
      () => anunciosDe(aparelho).editar(id, edicao),
    );
    // Assert
    esperarEncerrado(encerramento, 'outro');
    esperarRecusa(editada, 409, 'anuncio_nao_editavel');
    expect(await cenario.despejarAnuncios()).not.toContain('Título que não pode entrar');
  });

  test('CA-82 a edição que chega antes entra inteira, e o anúncio é encerrado depois', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const mudancas = { titulo: 'Título corrigido', bairro: 'Barra' };
    const edicao = await edicaoDe(aparelho, id, mudancas);
    // Act
    const [editada, encerramento] = await emFila(
      cenario,
      id,
      () => anunciosDe(aparelho).editar(id, edicao),
      () => encerrar(aparelho, id, 'outro'),
    );
    // Assert
    expect(editada.status).toBe(200);
    esperarEncerrado(encerramento, 'outro');
    expect(await cenario.lerAnuncios()).toMatchObject([{ ...mudancas, estado: 'encerrado' }]);
  });

  test('CA-82 ver o próprio anúncio Encerrado traz o desfecho e a data', async ({ skip }) => {
    skip('pendente: CA-82');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const id = await gravarEncerrado(cenario, conta.id, {
      desfecho: 'reencontrado',
      encerradoEm: '2026-02-01T02:30:00.000Z',
    });
    await cenario.inserirContato(id, CONTATO_SENTINELA);
    // Act
    const visto = await proprioAnuncio(aparelho, id);
    // Assert
    expect(visto).toMatchObject({
      estado: 'encerrado',
      podeEditar: false,
      [CAMPO_DO_DESFECHO]: 'reencontrado',
      [CAMPO_DA_DATA]: '2026-02-01T02:30:00.000Z',
    });
  });

  test.for(['ativo', 'em_analise', 'expirado', 'suspenso'] as const)(
    'CA-82 ver o próprio anúncio %s não traz desfecho nem data',
    async (estado, { skip }) => {
      skip('pendente: CA-82');
      // Arrange
      const { aparelho, id } = await comAnuncio({ estado });
      // Act
      const visto = await proprioAnuncio(aparelho, id);
      // Assert
      expect(visto).not.toHaveProperty(CAMPO_DO_DESFECHO);
      expect(visto).not.toHaveProperty(CAMPO_DA_DATA);
    },
  );
});
