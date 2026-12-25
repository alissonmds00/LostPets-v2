// Vínculo com a conta (CA-50), versão nova dos termos (CA-51) e configuração (RNF-13).
// Para ativar um teste, complete o que ele usa em `suporte/publicacao.ts` e apague a linha
// `skip('pendente: ...')`.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { describe, expect, test } from 'vitest';
import { configDaApiSchema, ErroDeConfiguracao, lerConfig } from '../../src/config.js';
import { ESTADOS_NAO_ATIVOS } from '../suporte/ambiente.js';
import { esperarSucesso, usuarioComAceite, usuarioSemAceite } from '../suporte/identidade.js';
import {
  anunciosDe,
  cenarioDePublicacao,
  esperarNadaGravado,
  imagem,
  novoEnvio,
  publicadoHaDias,
  VARIAVEL,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';

/** A versão da `autenticacao`, que não cita telefone, fotos nem localização. */
const VERSAO_ANTERIOR_DOS_TERMOS = '2026-12-23';

const FORA_DO_AR = ESTADOS_NAO_ATIVOS.filter((estado) => estado !== 'em_analise');

describe('CA-50 o anúncio pertence a uma conta, e o vínculo se desfaz quando ela é apagada', () => {
  test('CA-50 apagar a conta com anúncios fora do ar os deixa sem dono', async ({ skip }) => {
    skip('pendente: CA-50');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { conta } = await usuarioComAceite(cenario);
    for (const estado of FORA_DO_AR) await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1, { estado }));
    // Act
    await cenario.apagarConta(conta.id);
    // Assert
    expect(await cenario.lerContas()).not.toContainEqual(expect.objectContaining({ id: conta.id }));
    const anuncios = await cenario.lerAnuncios();
    expect(anuncios).toHaveLength(FORA_DO_AR.length);
    for (const anuncio of anuncios) expect(anuncio.conta_id).toBeNull();
    expect((await cenario.contarGravados()).fotos).toBe(FORA_DO_AR.length);
  });

  test.for(['ativo', 'em_analise'] as const)(
    'CA-50 o banco recusa apagar a conta com anúncio %s',
    async (estado, { skip }) => {
      skip('pendente: CA-50');
      // Arrange
      const cenario = await cenarioDePublicacao();
      const { conta } = await usuarioComAceite(cenario);
      await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1, { estado: 'encerrado' }));
      await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1, { estado }));
      const antes = await cenario.despejarAnuncios();
      // Act e assert: 23514 é a violação de uma restrição `check`.
      await expect(cenario.apagarConta(conta.id)).rejects.toMatchObject({ code: '23514' });
      expect(await cenario.lerContas()).toContainEqual(expect.objectContaining({ id: conta.id }));
      expect(await cenario.despejarAnuncios()).toBe(antes);
    },
  );

  test.for(['ativo', 'em_analise'] as const)(
    'CA-50 o banco recusa que um anúncio sem dono volte a %s',
    async (estado, { skip }) => {
      skip('pendente: CA-50');
      // Arrange
      const cenario = await cenarioDePublicacao();
      const { conta } = await usuarioComAceite(cenario);
      const id = await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1, { estado: 'encerrado' }));
      await cenario.apagarConta(conta.id);
      // Act e assert
      await expect(cenario.mudarEstado(id, estado)).rejects.toMatchObject({ code: '23514' });
    },
  );

  test('CA-50 os exemplos pertencem a uma só conta, sem credencial', async ({ skip }) => {
    skip('pendente: CA-50');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    await cenario.executarSeed();
    // Assert
    const donos = new Set((await cenario.lerAnuncios()).map((anuncio) => anuncio.conta_id));
    expect(donos.size).toBe(1);
    const [dono] = donos;
    expect(dono).not.toBeNull();
    expect(await cenario.lerCredenciais(dono!)).toEqual([]);
  });
});

describe('CA-51 quem aceitou a versão anterior precisa aceitar a nova para publicar', () => {
  test('CA-51 recusa até o aceite da versão atual, e depois publica', async ({ skip }) => {
    skip('pendente: CA-51');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const atual = await cenario.versaoAtualDosTermos();
    expect(atual).not.toBe(VERSAO_ANTERIOR_DOS_TERMOS);
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    await cenario.gravarAceite(conta.id, VERSAO_ANTERIOR_DOS_TERMOS);
    const envio = await novoEnvio();
    // Act
    const permissao = await anunciosDe(aparelho).consultarPermissao();
    const recusada = await anunciosDe(aparelho).publicar(envio);
    // Assert
    expect([permissao.status, recusada.status]).toEqual([403, 403]);
    expect(recusada.json<CorpoDeRecusa>().codigo).toBe('falta_aceite');
    await esperarNadaGravado(cenario);
    esperarSucesso(await aparelho.aceitarOsTermos(atual));
    esperarSucesso(await anunciosDe(aparelho).publicar(envio));
  });
});

const EXEMPLO = resolve(import.meta.dirname, '../../../../.env.example');

const NOVAS = ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY', ...Object.values(VARIAVEL)];

describe('RNF-13 limite, período, tamanho da foto e armazenamento vêm do ambiente', () => {
  test.for(NOVAS)('RNF-13 sem %s, a API não sobe e a mensagem cita o nome', async (nome, { skip }) => {
    skip('pendente: RNF-13');
    // Arrange
    const exemplo = parseEnv(await readFile(EXEMPLO, 'utf8')) as Record<string, string>;
    expect(exemplo[nome]).toBeTruthy();
    // Act
    let erro: unknown;
    try {
      lerConfig(configDaApiSchema, { ...exemplo, [nome]: '' });
    } catch (lancado) {
      erro = lancado;
    }
    // Assert
    expect(erro).toBeInstanceOf(ErroDeConfiguracao);
    expect((erro as ErroDeConfiguracao).message).toContain(nome);
  });

  test('RNF-13 o limite e o período configurados valem', async ({ skip }) => {
    skip('pendente: RNF-13');
    // Arrange
    const cenario = await cenarioDePublicacao({ limiteDeAnuncios: 2, periodoEmDias: 7 });
    const { aparelho, conta } = await usuarioComAceite(cenario);
    await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(8));
    await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(6));
    // Act
    const segunda = await anunciosDe(aparelho).publicar(await novoEnvio());
    const terceira = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert
    esperarSucesso(segunda);
    expect(terceira.status).toBe(409);
  });

  test('RNF-13 o tamanho da foto configurado vale', async ({ skip }) => {
    skip('pendente: RNF-13');
    // Arrange
    const cenario = await cenarioDePublicacao({ tamanhoDaFoto: 50_000 });
    const { aparelho } = await usuarioComAceite(cenario);
    const fotos = [await imagem({ tamanhoEmBytes: 50_001 })];
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({}, { fotos }));
    // Assert
    expect(resposta.status).toBe(400);
    await esperarNadaGravado(cenario);
  });
});
