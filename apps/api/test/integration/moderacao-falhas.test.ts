// Falha, demora e repetição: tentativas e reconciliação (CA-99) e o que chega tarde ou duas vezes (CA-100).
// Para ativar um teste, o harness de `suporte/moderacao.ts` precisa estar implementado; confira os nomes em
// `suporte/nomes-da-moderacao.ts` e apague a linha `skip('pendente: CA-xx')`.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { describe, expect, test } from 'vitest';
import { configDaApiSchema, ErroDeConfiguracao, lerConfig } from '../../src/config.js';
import { encerrar } from '../suporte/encerramento.js';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  administrador,
  ATRASADO,
  cenarioDeModeracao,
  CHAVE_DA_OPENAI,
  COMUM,
  esperarChamadas,
  esperarEstado,
  esperarVerificacoes,
  fila,
  foto,
  FOTO_DE_CASO,
  gravarEmAnalise,
  largurasRecebidas,
  lerConfigDoWorker,
  lerFotosVerificadas,
  lerSituacao,
  liberar,
  publicarCom,
  redis,
  registrosDeDecisao,
  semCobrir,
  suspender,
  trocarChave,
  VARIAVEL,
  verificacoesDe,
  worker,
} from '../suporte/moderacao.js';
import type { ModoDaOpenAi } from '../suporte/openai-falsa.js';
import { anunciosDe, edicaoDe, novoEnvio, proprioAnuncio, publicar } from '../suporte/publicacao.js';

const MODOS: ModoDaOpenAi[] = ['fora', 'erro-400', 'erro-429', 'erro-500', 'corpo-invalido', 'corpo-incompleto'];

describe('CA-99 a falha não perde o anúncio', () => {
  test.for(MODOS)('CA-99 com a OpenAI %s, há 5 tentativas, e a reconciliação recria a tarefa', async (modo) => {
    // Arrange
    const { openai, dono } = await cenarioDeModeracao();
    openai.usar(modo);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    await esperarChamadas(openai, 5);
    await fila.aguardar();
    // Assert: esgotadas, a foto segue pendente.
    expect(openai.recebidos()).toHaveLength(5);
    expect(await verificacoesDe(id)).toEqual(['pendente']);
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    openai.usar('responde');
    await fila.reconciliar();
    await esperarEstado(id, 'ativo');
  });

  test('CA-99 RNF-35 publicar não espera a resposta da OpenAI', async () => {
    // Arrange: a OpenAI só responde quando o teste soltar.
    const { openai, dono } = await cenarioDeModeracao({ variaveis: { [VARIAVEL.openaiPrazo]: '20000' } });
    const soltar = openai.segurar();
    // Act
    const inicio = Date.now();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    // Assert
    expect(Date.now() - inicio).toBeLessThan(10_000);
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    soltar();
    await esperarEstado(id, 'ativo');
  });

  test('CA-99 com o prazo da chamada esgotado, tenta de novo', async () => {
    // Arrange: só o primeiro pedido fica sem resposta.
    const { openai, dono } = await cenarioDeModeracao();
    openai.usar('lento', 1);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    // Assert
    await esperarEstado(id, 'ativo');
    expect(openai.recebidos()).toHaveLength(2);
  });

  test.for([
    { caso: 'o armazenamento fora do ar', provocar: 'derrubarArmazenamento' },
    { caso: 'o armazenamento sem responder', provocar: 'silenciarArmazenamento' },
    { caso: 'o arquivo sumido', provocar: undefined },
  ] as const)('CA-99 com $caso, a foto segue pendente e é verificada depois', { timeout: 60_000 }, async ({ provocar }) => {
    // Arrange: a foto é gravada com o worker parado.
    const { cenario, openai, dono } = await cenarioDeModeracao();
    await worker.parar();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    const [gravada] = await lerFotosVerificadas(id);
    if (provocar) await cenario[provocar]();
    else await trocarChave(gravada!.id, 'testes/sumida.jpg');
    // Act
    try {
      await worker.ligar();
      await fila.aguardar();
      // Assert
      expect(openai.recebidos()).toEqual([]);
      expect(await verificacoesDe(id)).toEqual(['pendente']);
    } finally {
      await cenario.restaurarArmazenamento();
      await trocarChave(gravada!.id, gravada!.chave);
    }
    await fila.reconciliar();
    await esperarEstado(id, 'ativo');
  });

  test.for(['derrubar', 'silenciar'] as const)(
    'CA-99 com o Redis (%s), publicar, editar e consultar funcionam, e a verificação vem depois',
    { timeout: 60_000 },
    async (como) => {
      // Arrange
      const { cenario, openai, dono } = await cenarioDeModeracao();
      await redis[como]();
      let id: string;
      try {
        // Act: publicar aceita no prazo de hoje (CA-45: abaixo de 30 s).
        const inicio = Date.now();
        id = await publicarCom(dono.aparelho, COMUM.primeira);
        expect(Date.now() - inicio).toBeLessThan(30_000);
        const edicao = await edicaoDe(dono.aparelho, id, { titulo: 'Título corrigido' });
        esperarSucesso(await anunciosDe(dono.aparelho).editar(id, edicao));
        // Assert
        expect((await proprioAnuncio(dono.aparelho, id)).estado).toBe('em_analise');
        expect((await cenario.get('/anuncios')).status).toBe(200);
        expect(openai.recebidos()).toEqual([]);
      } finally {
        await redis.restaurar();
      }
      await fila.reconciliar();
      await esperarEstado(id, 'ativo');
    },
  );

  test('CA-99 a foto pendente sem tarefa é recriada pela reconciliação e processada uma vez', async () => {
    // Arrange: a tarefa se perde antes de alguém a pegar (ADR-0005).
    const { openai, dono } = await cenarioDeModeracao();
    await worker.parar();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    await fila.apagar();
    await worker.ligar();
    await fila.aguardar();
    expect(openai.recebidos()).toEqual([]);
    // Act
    await fila.reconciliar();
    // Assert
    await esperarEstado(id, 'ativo');
    await fila.aguardar();
    expect(openai.recebidos()).toHaveLength(1);
  });

  test('CA-99 com a tarefa em andamento, a reconciliação não cria outra, nem duas ao mesmo tempo', async () => {
    // Arrange
    const { openai, dono } = await cenarioDeModeracao({ variaveis: { [VARIAVEL.openaiPrazo]: '20000' } });
    const soltar = openai.segurar();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    await esperarChamadas(openai, 1);
    // Act
    await Promise.all([fila.reconciliar(), fila.reconciliar()]);
    soltar();
    // Assert
    await esperarEstado(id, 'ativo');
    await fila.aguardar();
    expect(openai.recebidos()).toHaveLength(1);
  });

  test('CA-99 a reconciliação fica agendada a cada 5 minutos, uma só vez, mesmo se o Redis volta vazio', async () => {
    // Arrange
    await cenarioDeModeracao();
    await expect.poll(() => fila.lerAgenda()).toEqual([300_000]);
    // Act
    await redis.derrubar();
    await fila.apagarAgenda();
    expect(await fila.lerAgenda()).toEqual([]);
    await redis.restaurar();
    // Assert
    await expect.poll(() => fila.lerAgenda(), { timeout: 20_000 }).toEqual([300_000]);
  });

  test('CA-99 com o worker interrompido no meio, a tarefa é refeita', async () => {
    // Arrange
    const { openai, dono } = await cenarioDeModeracao({ variaveis: { [VARIAVEL.openaiPrazo]: '20000' } });
    const soltar = openai.segurar();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    await esperarChamadas(openai, 1);
    // Act
    await worker.matar();
    soltar();
    await worker.ligar();
    // Assert
    await esperarEstado(id, 'ativo');
    expect(openai.recebidos().length).toBeGreaterThan(1);
  }, 60_000);

  test('CA-99 à OpenAI vai só o arquivo, as tarefas levam só identificadores e os logs nada do anúncio', async () => {
    // Arrange
    const { cenario, openai, dono } = await cenarioDeModeracao();
    const textos = {
      titulo: 'Sumiu a Zulmira Sentinela',
      descricao: 'Descrição sentinela que não pode vazar.',
      contato: { nome: 'Zuleica Sentinela', whatsapp: '+5571987650123' },
    };
    openai.usar('erro-500', 1);
    // Act: uma falha, uma nova tentativa e uma foto retida.
    const id = await publicar(
      dono.aparelho,
      await novoEnvio(textos, { fotos: [await foto(FOTO_DE_CASO.retida.largura)] }),
    );
    await esperarVerificacoes(id, 'retida');
    await fila.aguardar();
    // Assert: RNF-36.
    const [gravada] = await lerFotosVerificadas(id);
    for (const pedido of openai.recebidos()) {
      expect(pedido.autorizacao).toBe(`Bearer ${CHAVE_DA_OPENAI}`);
      expect(JSON.parse(pedido.corpo)).toEqual({
        model: 'omni-moderation-latest',
        input: [{ type: 'image_url', image_url: { url: expect.stringMatching(/^data:image\/jpeg;base64,/) } }],
      });
    }
    const proibidos = ['Sentinela', 'Zulmira', 'Zuleica', '987650123', dono.conta.email, gravada!.chave, 'fotos.test'];
    const logs = cenario.lerLogs().join('\n');
    const tarefas = await fila.despejar();
    for (const trecho of [...proibidos, CHAVE_DA_OPENAI]) {
      expect(logs).not.toContain(trecho);
      expect(tarefas).not.toContain(trecho);
    }
    expect(tarefas).toMatch(new RegExp(`${id}|${gravada!.id}`));
  });

  test('CA-99 a saúde da API não depende do Redis nem da OpenAI', async () => {
    // Arrange
    const { cenario, openai } = await cenarioDeModeracao();
    openai.usar('fora');
    await redis.derrubar();
    // Act
    let status: number;
    try {
      status = (await cenario.get('/health')).status;
    } finally {
      await redis.restaurar();
    }
    // Assert
    expect(status).toBe(200);
  });

  const CONFIGURACOES = [
    { processo: 'api', nome: VARIAVEL.redis, valor: '' },
    { processo: 'api', nome: VARIAVEL.redis, valor: 'valor-sentinela' },
    { processo: 'worker', nome: VARIAVEL.redis, valor: '' },
    { processo: 'worker', nome: VARIAVEL.redis, valor: 'valor-sentinela' },
    { processo: 'worker', nome: VARIAVEL.openaiUrl, valor: '' },
    { processo: 'worker', nome: VARIAVEL.openaiUrl, valor: 'valor-sentinela' },
    { processo: 'worker', nome: VARIAVEL.openaiChave, valor: '' },
  ] as const;

  test.for(CONFIGURACOES)(
    'CA-99 o processo $processo não sobe com $nome="$valor" e diz qual, sem o valor',
    async ({ processo, nome, valor }) => {
      // Arrange
      const exemplo = parseEnv(await readFile(resolve(import.meta.dirname, '../../../../.env.example'), 'utf8'));
      const variaveis = { ...(exemplo as Record<string, string>), [nome]: valor };
      // Act
      const erro = await (async () =>
        processo === 'api' ? lerConfig(configDaApiSchema, variaveis) : await lerConfigDoWorker(variaveis))().then(
        () => undefined,
        (lancado: unknown) => lancado,
      );
      // Assert
      expect(erro).toBeInstanceOf(ErroDeConfiguracao);
      const { message } = erro as ErroDeConfiguracao;
      expect(message).toContain(nome);
      expect(message).not.toContain('valor-sentinela');
    },
  );
});

type Agir = (contexto: { id: string; fotos: string[]; dono: Aparelho; admin: Aparelho }) => Promise<{ status: number }>;

const ANTES_DO_RESULTADO: { caso: string; agir: Agir }[] = [
  { caso: 'o encerramento', agir: ({ id, dono }) => encerrar(dono, id, 'outro') },
  { caso: 'a liberação', agir: ({ id, fotos, admin }) => liberar(admin, id, semCobrir(fotos)) },
  { caso: 'a suspensão', agir: ({ id, fotos, admin }) => suspender(admin, id, fotos) },
];

describe('CA-100 o que chega tarde ou duas vezes não muda nada', () => {
  test('CA-100 a tarefa repetida não muda nada', async ({ skip }) => {
    skip('pendente: CA-100');
    // Arrange
    const { cenario, dono } = await cenarioDeModeracao();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    await esperarEstado(id, 'ativo');
    const antes = await cenario.despejarAnuncios();
    // Act
    await fila.repetirUltima();
    await fila.aguardar();
    // Assert
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await registrosDeDecisao(cenario)).toEqual([]);
  });

  test.for(ANTES_DO_RESULTADO)('CA-100 o resultado que chega depois de $caso não muda nada', async ({ agir }, { skip }) => {
    skip('pendente: CA-100');
    // Arrange: a resposta, que reteria a foto, fica presa.
    const { cenario, openai, dono } = await cenarioDeModeracao({ variaveis: { [VARIAVEL.openaiPrazo]: '20000' } });
    const admin = await administrador(cenario);
    const soltar = openai.segurar();
    const id = await publicarCom(dono.aparelho, FOTO_DE_CASO.retida.largura);
    await esperarChamadas(openai, 1);
    const fotos = (await lerFotosVerificadas(id)).map((f) => f.id);
    expect((await agir({ id, fotos, dono: dono.aparelho, admin: admin.aparelho })).status).toBeLessThan(300);
    const antes = await cenario.despejarAnuncios();
    // Act
    soltar();
    await fila.aguardar();
    // Assert
    expect(await cenario.despejarAnuncios()).toBe(antes);
  });

  test('CA-100 o resultado de uma foto que já saiu não retém o anúncio', async ({ skip }) => {
    skip('pendente: CA-100');
    // Arrange
    const { openai, dono } = await cenarioDeModeracao({ variaveis: { [VARIAVEL.openaiPrazo]: '20000' } });
    const soltar = openai.segurar(FOTO_DE_CASO.retida.largura);
    const id = await publicarCom(dono.aparelho, FOTO_DE_CASO.retida.largura, COMUM.primeira);
    // A comum pode chegar antes ou depois: o worker verifica mais de uma ao mesmo tempo.
    await expect.poll(() => largurasRecebidas(openai), { timeout: 20_000 }).toContain(FOTO_DE_CASO.retida.largura);
    const edicao = await edicaoDe(dono.aparelho, id);
    esperarSucesso(await anunciosDe(dono.aparelho).editar(id, { ...edicao, fotos: edicao.fotos.slice(1) }));
    // Act
    soltar();
    await fila.aguardar();
    // Assert
    await esperarEstado(id, 'ativo');
    expect(await verificacoesDe(id)).toEqual(['aprovada']);
  });

  test('CA-100 CA-94 as duas últimas fotos com resultado ao mesmo tempo deixam o anúncio Ativo', async ({ skip }) => {
    skip('pendente: CA-100');
    // Arrange: a linha presa põe as duas gravações em fila. Supõe o worker com o mesmo `application_name` da API.
    const { cenario, openai, dono } = await cenarioDeModeracao({ variaveis: { [VARIAVEL.openaiPrazo]: '20000' } });
    const soltar = openai.segurar();
    const id = await publicarCom(dono.aparelho, COMUM.primeira, COMUM.segunda);
    await esperarChamadas(openai, 2);
    const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'em_analise');
    // Act
    try {
      soltar();
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(2);
    } finally {
      await confirmar();
    }
    // Assert: nenhuma das duas viu a outra ainda pendente.
    await esperarEstado(id, 'ativo');
    expect(await verificacoesDe(id)).toEqual(['aprovada', 'aprovada']);
  });

  test.for(['ativo', 'encerrado', 'expirado', 'suspenso'] as const)(
    'CA-100 a reconciliação ignora o anúncio %s',
    async (estado, { skip }) => {
      skip('pendente: CA-100');
      // Arrange: uma foto pendente fora de Em análise.
      const { cenario, openai } = await cenarioDeModeracao();
      const outro = await usuarioComAceite(cenario);
      const { id } = await gravarEmAnalise(cenario, outro.conta.id, ['pendente'], ATRASADO);
      await cenario.mudarEstado(id, estado);
      // Act
      await fila.reconciliar();
      await fila.aguardar();
      // Assert
      expect(openai.recebidos()).toEqual([]);
      expect((await lerSituacao(id)).estado).toBe(estado);
    },
  );
});
