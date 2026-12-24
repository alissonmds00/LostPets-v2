// Requisitos não funcionais testáveis: RNF-07 (cookie de sessão) e RNF-09 (configuração).
// Para ativar um teste, apague a linha `skip('pendente: RNF-xx')`; os do RNF-07 pedem `obterCenario`.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { describe, expect, test } from 'vitest';
import { configDaApiSchema, ErroDeConfiguracao, lerConfig } from '../../src/config.js';
import {
  cenarioLimpo,
  errarASenha,
  SENHA,
  usuarioComSenha,
  type Aparelho,
  type PerfilDoGoogle,
} from '../suporte/identidade.js';

const EXEMPLO = resolve(import.meta.dirname, '../../../../.env.example');

async function exemplo(): Promise<Record<string, string>> {
  return parseEnv(await readFile(EXEMPLO, 'utf8')) as Record<string, string>;
}

const LOGINS = [
  { nome: 'com o Google', entrar: (a: Aparelho, p: PerfilDoGoogle) => a.entrarComGoogle(p) },
  { nome: 'com senha', entrar: (a: Aparelho, p: PerfilDoGoogle) => a.entrarComSenha(p.email, SENHA) },
];

/** O `Set-Cookie` da sessão é o que dura; o do vai e volta do Google expira em minutos. */
function cookiesDeSessao(aparelho: Aparelho): string[] {
  const sessoes = aparelho.identificadoresDeSessao();
  return aparelho.cookiesRecebidos().filter((cookie) => sessoes.some((id) => cookie.includes(id)));
}

describe('RNF-07 cookie de sessão', () => {
  test.for(LOGINS)('RNF-07 ao entrar $nome, o cookie é HttpOnly e restrito ao próprio site', async (caso, { skip }) => {
    skip('pendente: RNF-07');
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    const aparelho = cenario.aparelho();
    // Act
    await caso.entrar(aparelho, perfil);
    // Assert
    const cookies = cookiesDeSessao(aparelho);
    expect(cookies.length).toBeGreaterThan(0);
    for (const cookie of cookies) {
      expect(cookie).toMatch(/;\s*HttpOnly/i);
      expect(cookie).toMatch(/;\s*SameSite=(Lax|Strict)/i);
    }
  });

  test.for(LOGINS)('RNF-07 ao entrar $nome sobre HTTPS, o cookie só vai por HTTPS', async (caso, { skip }) => {
    skip('pendente: RNF-07');
    // Arrange
    const cenario = await cenarioLimpo({ comHttps: true });
    const { perfil } = await usuarioComSenha(cenario);
    const aparelho = cenario.aparelho();
    // Act
    await caso.entrar(aparelho, perfil);
    // Assert
    const cookies = cookiesDeSessao(aparelho);
    expect(cookies.length).toBeGreaterThan(0);
    for (const cookie of cookies) expect(cookie).toMatch(/;\s*Secure/i);
  });
});

describe('RNF-09 configuração pelo ambiente', () => {
  test('RNF-09 o .env.example é aceito pela validação da API', async ({ skip }) => {
    skip('pendente: RNF-09');
    // Arrange
    const variaveis = await exemplo();
    // Act e assert
    expect(() => lerConfig(configDaApiSchema, variaveis)).not.toThrow();
  });

  test('RNF-09 só com as variáveis de antes desta feature, a API não sobe', async ({ skip }) => {
    skip('pendente: RNF-09');
    // Arrange
    const { DATABASE_URL, API_PORT, FOTOS_URL_BASE } = await exemplo();
    // Act e assert: limites, chaves do Google e segredo da sessão são obrigatórios.
    expect(() => lerConfig(configDaApiSchema, { DATABASE_URL, API_PORT, FOTOS_URL_BASE })).toThrow(
      ErroDeConfiguracao,
    );
  });

  test('RNF-09 sem qualquer variável obrigatória, a mensagem cita o nome e não os valores', async ({ skip }) => {
    skip('pendente: RNF-09');
    // Arrange
    const variaveis = await exemplo();
    for (const nome of Object.keys(configDaApiSchema.shape)) {
      // Act
      let erro: unknown;
      try {
        lerConfig(configDaApiSchema, { ...variaveis, [nome]: '' });
      } catch (lancado) {
        erro = lancado;
      }
      // Assert
      expect(erro, nome).toBeInstanceOf(ErroDeConfiguracao);
      const { message } = erro as ErroDeConfiguracao;
      expect(message).toContain(nome);
      expect(message).not.toContain(variaveis[nome]!);
    }
  });

  test('RNF-09 o limite de erros de senha vem do ambiente', async ({ skip }) => {
    skip('pendente: RNF-09');
    // Arrange
    const cenario = await cenarioLimpo({ limiteDeErrosDeSenha: 2 });
    const { perfil } = await usuarioComSenha(cenario);
    await errarASenha(cenario, perfil.email, 2);
    // Act
    const resposta = await cenario.aparelho().entrarComSenha(perfil.email, SENHA);
    // Assert
    expect(resposta.status).toBe(401);
  });
});
