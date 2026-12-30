// Consulta de CEP do visitante, o ponto de partida sem conta: CA-69 e CA-70. A de quem publica é a `cep.test.ts`.
// Para ativar um teste, confira os nomes em `suporte/busca.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { CODIGO, consultarCepDoVisitante, type CepDoVisitante } from '../suporte/busca.js';
import { CEP_SO_DO_VIACEP, cenarioDeCep, CEPS } from '../suporte/cep.js';
import type { CorpoDeErro } from '../suporte/contrato.js';
import { esperarSucesso, usuarioSemAceite } from '../suporte/identidade.js';

const CEP_DESCONHECIDO = '99999999';

function esperarSemCep(texto: string, cep: string) {
  expect(texto).not.toContain(cep);
  expect(texto).not.toContain(`${cep.slice(0, 5)}-${cep.slice(5)}`);
}

describe('CA-69 consultar um CEP sem conta', () => {
  test.for(['01001000', '01001-000', '  01001-000  '])('CA-69 aceita "%s" sem sessão', async (cep, { skip }) => {
    skip('pendente: CA-69');
    // Arrange
    const cenario = await cenarioDeCep();
    // Act
    const resposta = await consultarCepDoVisitante(cenario.aparelho(), cep);
    // Assert: a cidade, a UF e o ponto, e nada do ViaCEP.
    esperarSucesso(resposta);
    expect(resposta.json()).toEqual({ uf: 'SP', cidade: 'São Paulo', latitude: -23.55, longitude: -46.63 });
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test('CA-69 com conta que não aceitou os termos, também responde', async ({ skip }) => {
    skip('pendente: CA-69');
    // Arrange
    const cenario = await cenarioDeCep();
    const { aparelho } = await usuarioSemAceite(cenario);
    // Act
    const resposta = await consultarCepDoVisitante(aparelho, CEPS.salvador.cep);
    // Assert
    esperarSucesso(resposta);
  });

  test('CA-69 não há limite de consultas', async ({ skip }) => {
    skip('pendente: CA-69');
    // Arrange: o limite de quem publica é 1.
    const cenario = await cenarioDeCep({ limiteDeConsultas: 1 });
    const aparelho = cenario.aparelho();
    // Act
    const respostas = [];
    for (let i = 0; i < 40; i++) respostas.push(await consultarCepDoVisitante(aparelho, CEPS.salvador.cep));
    // Assert
    for (const resposta of respostas) esperarSucesso(resposta);
  });

  test.for([
    { caso: '7 dígitos', cep: '0100100' },
    { caso: '9 dígitos', cep: '010010001' },
    { caso: 'letras', cep: '01001-abc' },
    { caso: 'vazio', cep: '' },
    { caso: 'ausente', cep: undefined },
    { caso: 'número em vez de texto', cep: 40020000 },
  ])('CA-69 $caso responde 400', async ({ cep }, { skip }) => {
    skip('pendente: CA-69');
    // Arrange
    const cenario = await cenarioDeCep();
    // Act
    const resposta = await consultarCepDoVisitante(cenario.aparelho(), cep);
    // Assert
    expect(resposta.status).toBe(400);
    expect(resposta.json<CorpoDeErro>().codigo).toBe(CODIGO.invalido);
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test.for([
    { caso: 'que só o ViaCEP conhece', cep: CEP_SO_DO_VIACEP },
    { caso: 'que ninguém conhece', cep: CEP_DESCONHECIDO },
  ])('CA-69 CEP fora da tabela, $caso, responde 404 sem chamar o ViaCEP', async ({ cep }, { skip }) => {
    skip('pendente: CA-69');
    // Arrange
    const cenario = await cenarioDeCep();
    // Act
    const resposta = await consultarCepDoVisitante(cenario.aparelho(), cep);
    // Assert
    expect(resposta.status).toBe(404);
    expect(resposta.json<CorpoDeErro>().codigo).toBe(CODIGO.cepNaoEncontrado);
    expect(cenario.viaCep.chamadas()).toBe(0);
  });

  test('CA-69 com o banco indisponível, responde 503', async ({ skip }) => {
    skip('pendente: CA-69');
    // Arrange
    const cenario = await cenarioDeCep();
    await cenario.derrubarBanco();
    // Act
    const resposta = await consultarCepDoVisitante(cenario.aparelho(), CEPS.salvador.cep);
    await cenario.restaurarBanco();
    // Assert
    expect(resposta.status).toBe(503);
  });
});

describe('CA-70 o ponto sai aproximado e o CEP não fica em lugar nenhum', () => {
  // Os da tabela têm 3 casas: a resposta sai na grade de 0,01 grau.
  test.for([
    { caso: CEPS.salvador, latitude: -12.97, longitude: -38.51 },
    { caso: CEPS.noronha, latitude: -3.84, longitude: -32.41 },
  ])('CA-70 o ponto do CEP de $caso.cidade sai arredondado', async ({ caso, latitude, longitude }, { skip }) => {
    skip('pendente: CA-70');
    // Arrange
    const cenario = await cenarioDeCep();
    // Act
    const resposta = await consultarCepDoVisitante(cenario.aparelho(), caso.cep);
    // Assert
    esperarSucesso(resposta);
    expect(resposta.json<CepDoVisitante>()).toMatchObject({ latitude, longitude });
  });

  test('CA-70 sucesso, recusas e falhas não deixam o CEP nem o ponto nos logs ou no banco', async ({ skip }) => {
    skip('pendente: CA-70');
    // Arrange
    const cenario = await cenarioDeCep();
    const aparelho = cenario.aparelho();
    cenario.limparLogs();
    // Act: 200, 400, 404 e 503.
    await consultarCepDoVisitante(aparelho, CEPS.saoPaulo.cep);
    await consultarCepDoVisitante(aparelho, '0100100');
    await consultarCepDoVisitante(aparelho, CEP_DESCONHECIDO);
    await cenario.derrubarBanco();
    await consultarCepDoVisitante(aparelho, CEPS.noronha.cep);
    await cenario.restaurarBanco();
    // Assert
    const lugares = [await cenario.despejarBanco(), ...cenario.lerLogs()].join('\n');
    expect(cenario.lerLogs().length).toBeGreaterThan(0);
    for (const cep of [CEPS.saoPaulo.cep, '0100100', CEP_DESCONHECIDO, CEPS.noronha.cep]) esperarSemCep(lugares, cep);
    expect(lugares).not.toMatch(/-23\.55|-46\.63/);
  });
});
