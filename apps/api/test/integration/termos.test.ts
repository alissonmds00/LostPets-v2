// Termos e aceite: CA-23, CA-24 e CA-25.
// Para ativar um teste, implemente `obterCenario` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { novoAnuncio } from '../suporte/ambiente.js';
import type { CorpoDeErro } from '../suporte/contrato.js';
import {
  ACAO,
  cenarioLimpo,
  contaPorEmail,
  DIA,
  esperarSucesso,
  outroAparelho,
  propriaConta,
  SENHA,
  usuarioComAceite,
  usuarioSemAceite,
  type Aparelho,
  type Cenario,
} from '../suporte/identidade.js';

const EXIGEM_ACEITE = [
  { nome: 'editar o nome', pedir: (a: Aparelho) => a.editarONome('Outro Nome') },
  { nome: 'definir a senha', pedir: (a: Aparelho) => a.definirOuTrocarASenha(SENHA) },
];

describe('CA-23 sem o aceite da versão atual, a conta só faz o que um visitante faz', () => {
  test.for(EXIGEM_ACEITE)('CA-23 $nome sem aceite responde 403, sem efeito', async (caso, { skip }) => {
    skip('pendente: CA-23');
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioSemAceite(cenario);
    // Act
    const resposta = await caso.pedir(aparelho);
    // Assert: o código distingue falta de aceite de falta de sessão.
    expect(resposta.status).toBe(403);
    const semSessao = await caso.pedir(cenario.aparelho());
    expect(resposta.json<CorpoDeErro>().codigo).not.toBe(semSessao.json<CorpoDeErro>().codigo);
    expect(await contaPorEmail(cenario, perfil.email)).toEqual(conta);
    expect(await cenario.lerCredenciais(conta.id)).toEqual(['google']);
  });

  test('CA-23 "ver a própria conta" funciona sem aceite e diz que ele falta', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioSemAceite(cenario);
    // Act
    const conta = await propriaConta(aparelho);
    // Assert
    expect(conta).toMatchObject({ nome: perfil.nome, email: perfil.email, temSenha: false, faltaAceite: true });
  });

  test('CA-23 sair de todos os aparelhos funciona sem aceite', async () => {
    // Suposição: o contrato da spec não lista 403 para esta operação.
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    // Act
    const resposta = await aparelho.sairDeTodosOsAparelhos();
    // Assert
    esperarSucesso(resposta);
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(0);
  });

  test('CA-23 uma versão nova dos termos volta a bloquear quem já tinha aceitado', async ({ skip }) => {
    skip('pendente: CA-23');
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho } = await usuarioComAceite(cenario);
    await cenario.publicarNovaVersaoDosTermos();
    // Act
    const resposta = await aparelho.editarONome('Outro Nome');
    // Assert
    expect(resposta.status).toBe(403);
    expect((await propriaConta(aparelho)).faltaAceite).toBe(true);
  });

  test.for([
    { nome: 'sem aceite', preparar: async (_cenario: Cenario, _aparelho: Aparelho) => {} },
    {
      nome: 'vencida',
      preparar: async (cenario: Cenario, _aparelho: Aparelho) => cenario.adiantarRelogio(31 * DIA),
    },
    {
      nome: 'adulterada',
      preparar: async (_cenario: Cenario, aparelho: Aparelho) => aparelho.adulterarSessao(),
    },
  ])('CA-23 CA-34 as leituras públicas respondem como a um visitante com a sessão $nome', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const id = await cenario.inserirAnuncio(novoAnuncio());
    const { aparelho } = await usuarioSemAceite(cenario);
    await caso.preparar(cenario, aparelho);
    for (const caminho of ['/anuncios', `/anuncios/${id}`]) {
      // Act
      const resposta = await aparelho.get(caminho);
      // Assert
      expect(resposta.status).toBe(200);
      expect(resposta.texto).toBe((await cenario.get(caminho)).texto);
    }
  });
});

describe('CA-24 aceite dos termos', () => {
  test('CA-24 aceitar grava a versão e a data e libera as operações protegidas', async ({ skip }) => {
    skip('pendente: CA-24');
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    const versao = await cenario.versaoAtualDosTermos();
    const antes = Date.now();
    // Act
    const resposta = await aparelho.aceitarOsTermos(versao);
    // Assert
    esperarSucesso(resposta);
    const aceites = await cenario.lerAceites(conta.id);
    expect(aceites).toMatchObject([{ contaId: conta.id, versao }]);
    expect(aceites[0]!.aceitoEm.getTime()).toBeGreaterThanOrEqual(antes - 1_000);
    expect(aceites[0]!.aceitoEm.getTime()).toBeLessThanOrEqual(Date.now() + 1_000);
    expect((await propriaConta(aparelho)).faltaAceite).toBe(false);
    esperarSucesso(await aparelho.editarONome('Outro Nome'));
  });

  test.for([
    { nome: 'em sequência', simultaneo: false },
    { nome: 'ao mesmo tempo', simultaneo: true },
  ])('CA-24 aceitar duas vezes $nome grava um só aceite', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    const versao = await cenario.versaoAtualDosTermos();
    const aceitar = () => aparelho.aceitarOsTermos(versao);
    // Act
    const respostas = caso.simultaneo
      ? await Promise.all([aceitar(), aceitar()])
      : [await aceitar(), await aceitar()];
    // Assert
    for (const resposta of respostas) esperarSucesso(resposta);
    expect(await cenario.lerAceites(conta.id)).toHaveLength(1);
  });

  test('CA-24 uma versão nova pede um novo aceite, que se soma ao anterior', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const antiga = await cenario.versaoAtualDosTermos();
    const nova = await cenario.publicarNovaVersaoDosTermos();
    expect((await propriaConta(aparelho)).faltaAceite).toBe(true);
    // Act
    const resposta = await aparelho.aceitarOsTermos(nova);
    // Assert
    esperarSucesso(resposta);
    expect((await cenario.lerAceites(conta.id)).map((a) => a.versao).sort()).toEqual([antiga, nova].sort());
    expect((await propriaConta(aparelho)).faltaAceite).toBe(false);
  });

  test('CA-24 aceitar uma versão que deixou de ser a atual responde 409, sem gravar', async () => {
    // Arrange: a versão mudou enquanto a pessoa lia.
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    const antiga = await cenario.versaoAtualDosTermos();
    await cenario.publicarNovaVersaoDosTermos();
    // Act
    const resposta = await aparelho.aceitarOsTermos(antiga);
    // Assert
    expect(resposta.status).toBe(409);
    expect(resposta.json<CorpoDeErro>().codigo).toEqual(expect.any(String));
    expect(await cenario.lerAceites(conta.id)).toHaveLength(0);
  });

  test.for([
    { nome: 'inexistente', versao: '1999-01-01' },
    { nome: 'ausente', versao: undefined },
    { nome: 'que não é data', versao: 'a mais recente' },
  ])('CA-24 aceite com versão $nome é recusado, sem gravar', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioSemAceite(cenario);
    // Act
    const resposta = await aparelho.aceitarOsTermos(caso.versao);
    // Assert: entrada inválida ou versão desatualizada.
    expect([400, 409]).toContain(resposta.status);
    expect(await cenario.lerAceites(conta.id)).toHaveLength(0);
  });
});

describe('CA-25 recusa dos termos', () => {
  test('CA-25 quem nunca aceitou tem a conta apagada na hora e todas as sessões terminam', async () => {
    // Arrange: a mesma pessoa em dois aparelhos.
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioSemAceite(cenario);
    const segundo = await outroAparelho(cenario, perfil);
    // Act
    const resposta = await aparelho.recusarOsTermos();
    // Assert
    esperarSucesso(resposta);
    expect(await cenario.lerContas()).toHaveLength(0);
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(0);
    expect(await cenario.despejarIdentidade()).not.toContain(perfil.email);
    expect((await aparelho.verAPropriaConta()).status).toBe(401);
    expect((await segundo.verAPropriaConta()).status).toBe(401);
    // O registro da recusa permanece, só com o identificador da conta.
    const recusas = (await cenario.lerRegistros()).filter((r) => r.acao === ACAO.recusa);
    expect(recusas.map((r) => r.contaId)).toEqual([conta.id]);
    expect(JSON.stringify(recusas)).not.toContain(perfil.email);
  });

  test('CA-25 quem recusou na primeira vez pode entrar de novo, como pessoa nova', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioSemAceite(cenario);
    esperarSucesso(await aparelho.recusarOsTermos());
    // Act
    const volta = await cenario.aparelho().entrarComGoogle(perfil);
    // Assert
    expect(volta.tela).toBe('termos');
    expect((await contaPorEmail(cenario, perfil.email)).id).not.toBe(conta.id);
  });

  test('CA-25 quem já aceitou uma versão anterior só perde a sessão atual', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioComAceite(cenario);
    const segundo = await outroAparelho(cenario, perfil);
    await cenario.publicarNovaVersaoDosTermos();
    // Act
    const resposta = await aparelho.recusarOsTermos();
    // Assert
    esperarSucesso(resposta);
    expect((await aparelho.verAPropriaConta()).status).toBe(401);
    expect((await segundo.verAPropriaConta()).status).toBe(200);
    expect(await cenario.lerContas()).toEqual([conta]);
    expect(await cenario.lerAceites(conta.id)).toHaveLength(1);
  });

  test('CA-25 um aceite simultâneo à recusa não é apagado', async () => {
    // Arrange: várias pessoas, porque a ordem de chegada muda a cada vez.
    const cenario = await cenarioLimpo();
    const versao = await cenario.versaoAtualDosTermos();
    for (let i = 0; i < 10; i++) {
      const { aparelho, conta } = await usuarioSemAceite(cenario);
      // Act
      const [aceite, recusa] = await Promise.all([aparelho.copiar().aceitarOsTermos(versao), aparelho.recusarOsTermos()]);
      // Assert: aceito, a conta fica; apagada antes, o aceite é recusado por falta de sessão.
      const existe = (await cenario.lerContas()).some(({ id }) => id === conta.id);
      esperarSucesso(recusa);
      expect([204, 401]).toContain(aceite.status);
      expect(existe).toBe(aceite.status === 204);
    }
  });
});
