// Consulta de CEP (CA-54 a CA-59), sugestão de cidade (CA-61) e configuração (RNF-18, RNF-19).
// Para ativar um teste, complete o harness em `suporte/cep.ts` e apague a linha `skip('pendente: CA-xx')`.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { describe, expect, test } from 'vitest';
import { configDaApiSchema, ErroDeConfiguracao, lerConfig } from '../../src/config.js';
import {
  CEP_DESCONHECIDO,
  CEP_SO_DO_VIACEP,
  cenarioDeCep,
  CEPS,
  CODIGO,
  consultarCep,
  ENDERECO_DO_VIACEP,
  sugerirCidade,
  VARIAVEL_DO_CEP,
  type CenarioDeCep,
  type CepConsultado,
  type ModoDoViaCep,
  type RecusaDaConsulta,
} from '../suporte/cep.js';
import { esperarSucesso, usuarioComAceite, usuarioSemAceite } from '../suporte/identidade.js';

/** As falhas do ViaCEP que a spec lista no CA-57. */
const FALHAS_DO_VIACEP: ModoDoViaCep[] = ['fora', 'lento', 'resposta-invalida', 'cidade-fora-da-lista'];

async function comConta(cenario: CenarioDeCep) {
  return (await usuarioComAceite(cenario)).aparelho;
}

/** Nem com hífen, nem sem. */
function esperarSemCep(texto: string, cep: string) {
  expect(texto).not.toContain(cep);
  expect(texto).not.toContain(`${cep.slice(0, 5)}-${cep.slice(5)}`);
}

describe('CA-54 consultar um CEP da tabela', () => {
  test.for(['40020000', '40020-000', '  40020-000  '])('CA-54 aceita "%s"', async (cep, { skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    // Act
    const resposta = await consultarCep(aparelho, cep);
    // Assert
    esperarSucesso(resposta);
    expect(resposta.json<CepConsultado>()).toMatchObject({ uf: 'BA', cidade: 'Salvador', origem: 'cep' });
  });

  test('CA-54 com o ViaCEP respondendo, traz rua e bairro, e nenhuma coordenada', async ({ skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    // Act
    const resposta = await consultarCep(aparelho, CEPS.salvador.cep);
    // Assert
    esperarSucesso(resposta);
    expect(resposta.json()).toEqual({ uf: 'BA', cidade: 'Salvador', origem: 'cep', ...ENDERECO_DO_VIACEP });
    expect(resposta.texto).not.toMatch(/latitude|longitude|-12\.9|-38\.5/);
    expect(cenario.viaCep.chamadas()).toBe(1);
  });

  test('CA-54 com o banco indisponível, responde 503', async ({ skip }) => {
    skip('pendente: CA-54');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    await cenario.derrubarBanco();
    // Act
    const resposta = await consultarCep(aparelho, CEPS.salvador.cep);
    await cenario.restaurarBanco();
    // Assert
    expect(resposta.status).toBe(503);
  });
});

const INVALIDOS = [
  { caso: '7 dígitos', cep: '4002000' },
  { caso: '9 dígitos', cep: '400200001' },
  { caso: 'letras', cep: '40020-abc' },
  { caso: 'vazio', cep: '' },
  { caso: 'ausente', cep: undefined },
  { caso: 'número em vez de texto', cep: 40020000 },
];

const NAO_ENCONTRADOS: { caso: string; cep: string; viaCep: ModoDoViaCep }[] = [
  { caso: 'desconhecido da tabela e do ViaCEP', cep: CEP_DESCONHECIDO, viaCep: 'responde' },
  ...FALHAS_DO_VIACEP.map((viaCep) => ({ caso: `fora da tabela, ViaCEP ${viaCep}`, cep: CEP_SO_DO_VIACEP, viaCep })),
];

describe('CA-55 CEP inválido ou não encontrado', () => {
  test.for(INVALIDOS)('CA-55 $caso responde 400, sem chamar o ViaCEP', async ({ cep }, { skip }) => {
    skip('pendente: CA-55');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    // Act
    const resposta = await consultarCep(aparelho, cep);
    // Assert
    expect(resposta.status).toBe(400);
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test.for(NAO_ENCONTRADOS)('CA-55 $caso responde 404', async ({ cep, viaCep }, { skip }) => {
    skip('pendente: CA-55');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    cenario.viaCep.usar(viaCep);
    // Act
    const resposta = await consultarCep(aparelho, cep);
    // Assert
    expect(resposta.status).toBe(404);
    expect(resposta.json<RecusaDaConsulta>().codigo).toBe(CODIGO.naoEncontrado);
  });
});

describe('CA-56 CEP que só o ViaCEP conhece', () => {
  test('CA-56 devolve a cidade dele, com origem cidade', async ({ skip }) => {
    skip('pendente: CA-56');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    // Act
    const resposta = await consultarCep(aparelho, CEP_SO_DO_VIACEP);
    // Assert
    esperarSucesso(resposta);
    expect(resposta.json<CepConsultado>()).toMatchObject({ uf: 'BA', cidade: 'Feira de Santana', origem: 'cidade' });
  });
});

describe('CA-57 falha do ViaCEP não impede a consulta', () => {
  test.for(FALHAS_DO_VIACEP)('CA-57 ViaCEP %s: responde a cidade, sem rua nem bairro', async (modo, { skip }) => {
    skip('pendente: CA-57');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    cenario.viaCep.usar(modo);
    cenario.limparLogs();
    // Act
    const resposta = await consultarCep(aparelho, CEPS.salvador.cep);
    // Assert: a falha vai para o log só com o tipo.
    esperarSucesso(resposta);
    expect(resposta.json()).toEqual({ uf: 'BA', cidade: 'Salvador', origem: 'cep' });
    const logs = cenario.lerLogs().join('\n');
    expect(logs).toMatch(/viacep/i);
    esperarSemCep(logs, CEPS.salvador.cep);
  });

  test('CA-57 RNF-19 desiste do ViaCEP em 2 segundos, sem nova tentativa', async ({ skip }) => {
    skip('pendente: CA-57');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    cenario.viaCep.usar('lento');
    // Act
    const inicio = Date.now();
    const resposta = await consultarCep(aparelho, CEPS.salvador.cep);
    const duracao = Date.now() - inicio;
    // Assert
    esperarSucesso(resposta);
    expect(duracao).toBeGreaterThanOrEqual(1_900);
    expect(duracao).toBeLessThan(3_500);
    expect(cenario.viaCep.chamadas()).toBe(1);
  });
});

describe('CA-58 sessão e limite de consultas por conta', () => {
  test('CA-58 sem sessão responde 401, sem chamar o ViaCEP', async ({ skip }) => {
    skip('pendente: CA-58');
    // Arrange
    const cenario = await cenarioDeCep();
    // Act
    const resposta = await consultarCep(cenario.aparelho(), CEPS.salvador.cep);
    // Assert
    expect(resposta.status).toBe(401);
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test('CA-58 CA-61 sem o aceite atual dos termos, consultar e sugerir respondem 403, sem chamar o ViaCEP', async ({ skip }) => {
    skip('pendente: CA-58');
    // Arrange
    const cenario = await cenarioDeCep();
    const { aparelho } = await usuarioSemAceite(cenario);
    // Act
    const respostas = [await consultarCep(aparelho, CEPS.salvador.cep), await sugerirCidade(aparelho, CEPS.salvador)];
    // Assert
    expect(respostas.map(({ status }) => status)).toEqual([403, 403]);
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test('CA-58 consulta com formato inválido não conta no limite; a não encontrada conta', async ({ skip }) => {
    skip('pendente: CA-58');
    // Arrange
    const cenario = await cenarioDeCep({ limiteDeConsultas: 2 });
    const aparelho = await comConta(cenario);
    expect((await consultarCep(aparelho, '123')).status).toBe(400);
    expect((await consultarCep(aparelho, CEP_DESCONHECIDO)).status).toBe(404);
    // Act
    const ultima = await consultarCep(aparelho, CEPS.salvador.cep);
    const excedente = await consultarCep(aparelho, CEPS.salvador.cep);
    // Assert
    esperarSucesso(ultima);
    expect(excedente.status).toBe(429);
  });

  test('CA-58 aceita até o limite, recusa a seguinte com o momento, e depois dele volta a aceitar', async ({ skip }) => {
    skip('pendente: CA-58');
    // Arrange: a sugestão de cidade não conta.
    const cenario = await cenarioDeCep({ limiteDeConsultas: 2 });
    const aparelho = await comConta(cenario);
    const outra = await comConta(cenario);
    esperarSucesso(await sugerirCidade(aparelho, CEPS.salvador));
    esperarSucesso(await consultarCep(aparelho, CEPS.salvador.cep));
    esperarSucesso(await consultarCep(aparelho, CEPS.saoPaulo.cep));
    const chamadas = cenario.viaCep.chamadas();
    // Act
    const recusada = await consultarCep(aparelho, CEPS.salvador.cep);
    // Assert
    expect(recusada.status).toBe(429);
    const { codigo, proximaConsulta } = recusada.json<RecusaDaConsulta>();
    expect(codigo).toBe(CODIGO.limite);
    expect(Date.parse(proximaConsulta!)).toBeGreaterThan(Date.now());
    expect(cenario.viaCep.chamadas()).toBe(chamadas);
    // O limite é por conta.
    esperarSucesso(await consultarCep(outra, CEPS.salvador.cep));
    cenario.adiantarRelogio(Date.parse(proximaConsulta!) - Date.now() + 1_000);
    esperarSucesso(await consultarCep(aparelho, CEPS.salvador.cep));
  });

  test('CA-58 consultas simultâneas na última vaga não passam do limite', async ({ skip }) => {
    skip('pendente: CA-58');
    // Arrange
    const cenario = await cenarioDeCep({ limiteDeConsultas: 2 });
    const aparelho = await comConta(cenario);
    esperarSucesso(await consultarCep(aparelho, CEPS.salvador.cep));
    // Act
    const respostas = await Promise.all(Array.from({ length: 5 }, () => consultarCep(aparelho, CEPS.salvador.cep)));
    // Assert
    expect(respostas.map(({ status }) => status < 300).filter(Boolean)).toHaveLength(1);
    expect(respostas.filter(({ status }) => status === 429)).toHaveLength(4);
    expect(cenario.viaCep.chamadas()).toBe(2);
  });
});

describe('CA-59 o CEP consultado não fica guardado nem registrado', () => {
  test('CA-59 sucesso, recusas e falhas não deixam o CEP no banco, nos logs nem na auditoria', async ({ skip }) => {
    skip('pendente: CA-59');
    // Arrange
    const cenario = await cenarioDeCep({ limiteDeConsultas: 4 });
    const aparelho = await comConta(cenario);
    cenario.limparLogs();
    // Act: 200, 200 só do ViaCEP, 404, 200 com falha, 429 e 503.
    await consultarCep(aparelho, CEPS.salvador.cep);
    await consultarCep(aparelho, CEP_SO_DO_VIACEP);
    await consultarCep(aparelho, CEP_DESCONHECIDO);
    cenario.viaCep.usar('fora');
    await consultarCep(aparelho, CEPS.divisaDeLauro.cep);
    await consultarCep(aparelho, CEPS.divisaDeSalvador.cep);
    await cenario.derrubarBanco();
    await consultarCep(aparelho, CEPS.noronha.cep);
    await cenario.restaurarBanco();
    // Assert
    const lugares = [await cenario.despejarBanco(), ...cenario.lerLogs()].join('\n');
    for (const cep of [
      CEPS.salvador.cep,
      CEP_SO_DO_VIACEP,
      CEP_DESCONHECIDO,
      CEPS.divisaDeLauro.cep,
      CEPS.divisaDeSalvador.cep,
      CEPS.noronha.cep,
    ]) {
      esperarSemCep(lugares, cep);
    }
  });
});

const PONTOS = [
  { caso: 'no CEP de São Paulo', ponto: CEPS.saoPaulo, cidade: 'São Paulo' },
  { caso: 'do lado de Salvador da divisa', ponto: { latitude: -12.9072, longitude: -38.3411 }, cidade: 'Salvador' },
  { caso: 'do lado de Lauro de Freitas da divisa', ponto: { latitude: -12.8961, longitude: -38.3411 }, cidade: 'Lauro de Freitas' },
  // Antes de arredondar, o mais próximo é o de Salvador; depois, o de Lauro de Freitas.
  { caso: 'arredondado antes da busca', ponto: { latitude: -12.9044, longitude: -38.34 }, cidade: 'Lauro de Freitas' },
];

const PONTOS_RECUSADOS = [
  { caso: 'em Lisboa', ponto: { latitude: 38.7223, longitude: -9.1393 } },
  { caso: 'latitude fora da faixa', ponto: { latitude: -91, longitude: -38.5 } },
  { caso: 'longitude fora da faixa', ponto: { latitude: -12.9, longitude: 181 } },
  { caso: 'ausente', ponto: {} },
];

describe('CA-61 sugerir a cidade do CEP mais próximo', () => {
  test.for(PONTOS)('CA-61 ponto $caso: $cidade', async ({ ponto, cidade }, { skip }) => {
    skip('pendente: CA-61');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    // Act
    const resposta = await sugerirCidade(aparelho, { latitude: ponto.latitude, longitude: ponto.longitude });
    // Assert
    esperarSucesso(resposta);
    expect(resposta.json()).toMatchObject({ cidade });
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test('CA-61 o ponto recebido, com muitas casas, não vai para os logs nem para o banco', async ({ skip }) => {
    skip('pendente: CA-61');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    cenario.limparLogs();
    // Act
    esperarSucesso(await sugerirCidade(aparelho, { latitude: -12.9714217, longitude: -38.5108391 }));
    // Assert
    const lugares = [await cenario.despejarBanco(), ...cenario.lerLogs()].join('\n');
    expect(lugares).not.toContain('12.9714');
    expect(lugares).not.toContain('38.5108');
  });

  test.for(PONTOS_RECUSADOS)('CA-61 ponto $caso responde 400', async ({ ponto }, { skip }) => {
    skip('pendente: CA-61');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    // Act
    const resposta = await sugerirCidade(aparelho, ponto);
    // Assert
    expect(resposta.status).toBe(400);
  });

  test('CA-61 sem sessão responde 401', async ({ skip }) => {
    skip('pendente: CA-61');
    // Arrange
    const cenario = await cenarioDeCep();
    // Act
    const resposta = await sugerirCidade(cenario.aparelho(), CEPS.salvador);
    // Assert
    expect(resposta.status).toBe(401);
  });

  test('CA-61 com o banco indisponível, responde 503', async ({ skip }) => {
    skip('pendente: CA-61');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = await comConta(cenario);
    await cenario.derrubarBanco();
    // Act
    const resposta = await sugerirCidade(aparelho, CEPS.salvador);
    await cenario.restaurarBanco();
    // Assert
    expect(resposta.status).toBe(503);
  });
});

const EXEMPLO = resolve(import.meta.dirname, '../../../../.env.example');

describe('CA-58 RNF-18 o limite, o período e o endereço do ViaCEP vêm do ambiente', () => {
  test.for(Object.values(VARIAVEL_DO_CEP))('CA-58 RNF-18 sem %s, a API não sobe e a mensagem cita o nome', async (nome, { skip }) => {
    skip('pendente: CA-58');
    // Arrange
    const exemplo = parseEnv(await readFile(EXEMPLO, 'utf8')) as Record<string, string>;
    expect(exemplo[nome]).toBeTruthy();
    // Act
    const ler = () => lerConfig(configDaApiSchema, { ...exemplo, [nome]: '' });
    // Assert
    expect(ler).toThrow(ErroDeConfiguracao);
    expect(ler).toThrow(nome);
  });
});
