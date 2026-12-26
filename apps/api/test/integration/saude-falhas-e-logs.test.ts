// Saúde (CA-13), banco lento ou fora do ar (CA-14) e logs (CA-19).
import { describe, expect, test } from 'vitest';
import {
  ambienteLimpo,
  CONTATO_SENTINELA,
  novoAnuncio,
  TRECHOS_PROIBIDOS,
  type Ambiente,
  type Resposta,
} from '../suporte/ambiente.js';
import { CABECALHO_DO_CODIGO, CAMPO_DO_CODIGO_NO_LOG, type CorpoDeErro } from '../suporte/contrato.js';

function esperarFalha503(resposta: Resposta): CorpoDeErro {
  expect(resposta.status).toBe(503);
  const corpo = resposta.json<CorpoDeErro>();
  expect(corpo.codigo).toEqual(expect.any(String));
  expect(corpo.mensagem).toEqual(expect.any(String));
  expect(corpo.codigoDaRequisicao).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  // O código é sorteado e pode conter "5432": fica fora da procura.
  expect(resposta.texto.replace(corpo.codigoDaRequisicao, '')).not.toMatch(
    /stack|select |drizzle|postgres|ECONNREFUSED|timeout|5432|password|node_modules/i,
  );
  return corpo;
}

async function comContatoSentinela(amb: Ambiente): Promise<string> {
  const id = await amb.inserirAnuncio(novoAnuncio({ latitude: -12.97, longitude: -38.51 }));
  await amb.inserirContato(id, CONTATO_SENTINELA);
  return id;
}

describe('CA-13 saúde', () => {
  test('CA-13 com o banco disponível, GET /health responde 200', async () => {
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const resposta = await amb.get('/health');
    // Assert
    expect(resposta.status).toBe(200);
  });

  test('CA-13 sem o banco, GET /health responde 503 sem detalhe interno e volta a 200 depois', async () => {
    // Arrange
    const amb = await ambienteLimpo();
    await amb.derrubarBanco();
    try {
      // Act
      const resposta = await amb.get('/health');
      // Assert
      esperarFalha503(resposta);
    } finally {
      await amb.restaurarBanco();
    }
    expect((await amb.get('/health')).status).toBe(200);
  });
});

describe('CA-14 banco lento ou indisponível', () => {
  test.for([
    { nome: 'lista', caminho: (_id: string) => '/anuncios' },
    { nome: 'detalhe', caminho: (id: string) => `/anuncios/${id}` },
  ])('CA-14 consulta da $nome acima de 3 s é interrompida e vira 503', async (caso) => {
    // Arrange: outra conexão bloqueia a tabela, então a consulta da API fica presa.
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio());
    const liberar = await amb.bloquearLeituraDeAnuncios();
    try {
      // Act
      const inicio = performance.now();
      const resposta = await amb.get(caso.caminho(id));
      const duracao = performance.now() - inicio;
      // Assert: não desiste cedo e responde antes dos 5 s que o web espera.
      esperarFalha503(resposta);
      expect(duracao).toBeGreaterThanOrEqual(2_900);
      expect(duracao).toBeLessThan(5_000);
      // Interrompida de fato, e não só abandonada pela API. O PostgreSQL envia o erro antes de se declarar
      // ocioso, daí a espera curta; uma consulta abandonada seguiria presa no bloqueio.
      await expect.poll(() => amb.contarConsultasEmAndamento(), { timeout: 500, interval: 10 }).toBe(0);
    } finally {
      await liberar();
    }
    expect((await amb.get(caso.caminho(id))).status).toBe(200);
  });

  test('CA-14 com o banco sem responder, a lista desiste antes dos 5 s e vira 503', async () => {
    // Arrange: já há uma conexão aberta quando o banco emudece.
    const amb = await ambienteLimpo();
    expect((await amb.get('/anuncios')).status).toBe(200);
    await amb.silenciarBanco();
    try {
      // Act
      const inicio = performance.now();
      const resposta = await amb.get('/anuncios');
      // Assert
      esperarFalha503(resposta);
      expect(performance.now() - inicio).toBeLessThan(5_000);
    } finally {
      await amb.restaurarBanco();
    }
    expect((await amb.get('/anuncios')).status).toBe(200);
  });

  test.for([
    { nome: 'lista', caminho: '/anuncios' },
    { nome: 'detalhe', caminho: '/anuncios/01900000-0000-7000-8000-000000000000' },
  ])('CA-14 com o banco fora do ar, a $nome responde 503 no formato padrão', async (caso) => {
    // Arrange
    const amb = await ambienteLimpo();
    await amb.derrubarBanco();
    try {
      // Act
      const resposta = await amb.get(caso.caminho);
      // Assert
      esperarFalha503(resposta);
    } finally {
      await amb.restaurarBanco();
    }
  });
});

describe('CA-19 logs de requisição', () => {
  /** Linhas de log estruturado (JSON) produzidas pela requisição. */
  function registros(amb: Ambiente): Record<string, unknown>[] {
    return amb.lerLogs().map((linha) => JSON.parse(linha) as Record<string, unknown>);
  }

  function esperarLogLimpo(amb: Ambiente) {
    const bruto = amb.lerLogs().join('\n');
    for (const trecho of TRECHOS_PROIBIDOS) {
      expect(bruto).not.toContain(trecho);
    }
  }

  test.for([
    { nome: 'lista 200', caminho: (_id: string) => '/anuncios', status: 200 },
    { nome: 'detalhe 200', caminho: (id: string) => `/anuncios/${id}`, status: 200 },
    { nome: 'saúde 200', caminho: (_id: string) => '/health', status: 200 },
  ])('CA-19 $nome é registrado com código da requisição e sem contato nem coordenada', async (caso) => {
    // Arrange
    const amb = await ambienteLimpo();
    const id = await comContatoSentinela(amb);
    amb.limparLogs();
    // Act
    const resposta = await amb.get(caso.caminho(id));
    // Assert
    expect(resposta.status).toBe(caso.status);
    expect(registros(amb).some((r) => Boolean(r[CAMPO_DO_CODIGO_NO_LOG]))).toBe(true);
    esperarLogLimpo(amb);
  });

  test.for([
    { nome: 'erro 400', caminho: '/anuncios?limite=0', status: 400 },
    { nome: 'erro 404', caminho: '/anuncios/abc', status: 404 },
  ])('CA-19 $nome é registrado com o mesmo código devolvido ao cliente', async (caso) => {
    // Arrange
    const amb = await ambienteLimpo();
    await comContatoSentinela(amb);
    amb.limparLogs();
    // Act
    const resposta = await amb.get(caso.caminho);
    // Assert
    expect(resposta.status).toBe(caso.status);
    const { codigoDaRequisicao } = resposta.json<CorpoDeErro>();
    expect(registros(amb).some((r) => r[CAMPO_DO_CODIGO_NO_LOG] === codigoDaRequisicao)).toBe(true);
    esperarLogLimpo(amb);
  });

  test.for([
    { nome: 'um UUID vale', enviado: '0b8f4a52-6d1e-4c1a-9a53-1f2f0b9c7d10', aceito: true },
    { nome: 'texto livre é ignorado', enviado: CONTATO_SENTINELA.whatsapp, aceito: false },
  ])('CA-19 no código recebido do web, $nome', async (caso) => {
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const resposta = await amb.get('/anuncios/abc', { [CABECALHO_DO_CODIGO]: caso.enviado });
    // Assert
    const { codigoDaRequisicao } = resposta.json<CorpoDeErro>();
    expect(codigoDaRequisicao === caso.enviado).toBe(caso.aceito);
    expect(registros(amb).map((r) => r[CAMPO_DO_CODIGO_NO_LOG])).toEqual([codigoDaRequisicao]);
    esperarLogLimpo(amb);
  });

  test('CA-19 falha 503 é registrada com o código e sem contato nem coordenada', async () => {
    // Arrange
    const amb = await ambienteLimpo();
    const id = await comContatoSentinela(amb);
    amb.limparLogs();
    const liberar = await amb.bloquearLeituraDeAnuncios();
    try {
      // Act: o teste cancela a consulta, em vez de esperar o prazo dela, que o CA-14 já cobre. O relógio da VM do
      // Docker recua alguns segundos de tempos em tempos, o PostgreSQL adia o prazo e a API desiste antes, sem o 57014.
      const pedido = amb.get(`/anuncios/${id}`);
      await expect.poll(() => amb.cancelarConsultasBloqueadas(), { timeout: 2_500, interval: 20 }).toBe(1);
      const corpo = esperarFalha503(await pedido);
      // Assert
      expect(registros(amb).some((r) => r[CAMPO_DO_CODIGO_NO_LOG] === corpo.codigoDaRequisicao)).toBe(true);
      esperarLogLimpo(amb);
      // A causa fica (57014: consulta cancelada), e a consulta e os valores dela, não.
      expect(amb.lerLogs().join('\n')).toContain('57014');
      expect(amb.lerLogs().join('\n')).not.toMatch(/select |Failed query|params/i);
    } finally {
      await liberar();
    }
  });
});
