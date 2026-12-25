// Casos de borda do limite de erros de senha (CA-27) que `senha.test.ts` não cobre.
import { expect, test } from 'vitest';
import {
  cenarioLimpo,
  errarASenha,
  esperarSucesso,
  MINUTO,
  SENHA,
  usuarioComSenha,
  usuarioSemAceite,
} from '../suporte/identidade.js';

test('CA-27 tentativas durante o bloqueio não o prolongam', async () => {
  // Arrange
  const cenario = await cenarioLimpo();
  const { perfil } = await usuarioComSenha(cenario);
  await errarASenha(cenario, perfil.email, 5);
  cenario.adiantarRelogio(10 * MINUTO);
  await errarASenha(cenario, perfil.email, 5);
  cenario.adiantarRelogio(5 * MINUTO + 10_000);
  // Act
  const resposta = await cenario.aparelho().entrarComSenha(perfil.email, SENHA);
  // Assert
  esperarSucesso(resposta);
});

test('CA-27 a janela de 15 minutos desliza, e o bloqueio conta do quinto erro', async () => {
  // Arrange: aos 16 minutos, o primeiro erro já não soma; aos 17, são 5 nos últimos 15.
  const cenario = await cenarioLimpo();
  const { perfil } = await usuarioComSenha(cenario);
  await errarASenha(cenario, perfil.email, 1);
  cenario.adiantarRelogio(14 * MINUTO);
  await errarASenha(cenario, perfil.email, 3);
  cenario.adiantarRelogio(2 * MINUTO);
  await errarASenha(cenario, perfil.email, 1);
  cenario.adiantarRelogio(MINUTO);
  await errarASenha(cenario, perfil.email, 1);
  // Aos 30 minutos, 3 dos erros já saíram da janela, mas o bloqueio ainda vale.
  cenario.adiantarRelogio(13 * MINUTO);
  // Act
  const durante = await cenario.aparelho().entrarComSenha(perfil.email, SENHA);
  cenario.adiantarRelogio(2 * MINUTO + 10_000);
  const depois = await cenario.aparelho().entrarComSenha(perfil.email, SENHA);
  // Assert
  expect(durante.status).toBe(401);
  esperarSucesso(depois);
});

test('CA-25 CA-27 recusar os termos depois de uma tentativa de senha apaga a conta', async () => {
  // Arrange
  const cenario = await cenarioLimpo();
  const { aparelho, perfil } = await usuarioSemAceite(cenario);
  await errarASenha(cenario, perfil.email, 1);
  // Act
  const resposta = await aparelho.recusarOsTermos();
  // Assert
  esperarSucesso(resposta);
  expect(await cenario.lerContas()).toEqual([]);
});
