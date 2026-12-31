// Nome, sessão, saída e papel: CA-29, CA-30, CA-31 e CA-36.
import { describe, expect, test } from 'vitest';
import type { CorpoDeErro } from '../suporte/contrato.js';
import {
  cenarioLimpo,
  contaPorEmail,
  DIA,
  esperarSucesso,
  HORA,
  outroAparelho,
  PAPEL,
  perfilDoGoogle,
  propriaConta,
  SENHA,
  usuarioComAceite,
  usuarioComSenha,
  usuarioSemAceite,
  type Aparelho,
  type Cenario,
  type Usuario,
} from '../suporte/identidade.js';

/** Todas as operações que exigem sessão. */
const PROTEGIDAS = [
  { nome: 'ver a própria conta', pedir: (a: Aparelho, _versao: string) => a.verAPropriaConta() },
  { nome: 'editar o nome', pedir: (a: Aparelho, _versao: string) => a.editarONome('Nome Forjado') },
  { nome: 'definir a senha', pedir: (a: Aparelho, _versao: string) => a.definirOuTrocarASenha(SENHA) },
  { nome: 'aceitar os termos', pedir: (a: Aparelho, versao: string) => a.aceitarOsTermos(versao) },
  { nome: 'recusar os termos', pedir: (a: Aparelho, _versao: string) => a.recusarOsTermos() },
  { nome: 'sair de todos os aparelhos', pedir: (a: Aparelho, _versao: string) => a.sairDeTodosOsAparelhos() },
];

interface PedidoDeFora {
  nome: string;
  criar(cenario: Cenario): Promise<Usuario>;
  pedir(aparelho: Aparelho, usuario: Usuario, versao: string): Promise<{ status: number }>;
}

describe('CA-29 editar o nome', () => {
  test.for([
    { caso: '1 caractere', enviado: 'A', gravado: null },
    { caso: '2 caracteres', enviado: 'Al', gravado: 'Al' },
    { caso: '60 caracteres', enviado: 'a'.repeat(60), gravado: 'a'.repeat(60) },
    { caso: '61 caracteres', enviado: 'a'.repeat(61), gravado: null },
    { caso: 'vazio', enviado: '', gravado: null },
    { caso: 'só espaços', enviado: '      ', gravado: null },
    { caso: '2 caracteres com espaços nas pontas', enviado: '  Al  ', gravado: 'Al' },
    { caso: '1 caractere com espaços nas pontas', enviado: '  A  ', gravado: null },
  ])('CA-29 nome com $caso', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComAceite(cenario);
    // Act
    const resposta = await aparelho.editarONome(caso.enviado);
    // Assert
    if (caso.gravado === null) expect(resposta.status).toBe(400);
    else esperarSucesso(resposta);
    expect((await propriaConta(aparelho)).nome).toBe(caso.gravado ?? perfil.nome);
  });

  test('CA-29 um login posterior com o Google não desfaz o nome editado', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComAceite(cenario);
    esperarSucesso(await aparelho.editarONome('Nome Escolhido'));
    // Act
    const depois = await outroAparelho(cenario, { ...perfil, nome: 'Nome do Google' });
    // Assert
    expect((await propriaConta(depois)).nome).toBe('Nome Escolhido');
  });

  test('CA-29 informar outra conta no pedido não altera o nome dela', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const uma = await usuarioComAceite(cenario);
    const outra = await usuarioComAceite(cenario);
    // Act: os campos a mais podem ser ignorados ou recusar o pedido.
    await uma.aparelho.editarONome('Nome Forjado', { id: outra.conta.id, contaId: outra.conta.id });
    // Assert
    expect(await contaPorEmail(cenario, outra.perfil.email)).toEqual(outra.conta);
  });

  test('CA-29 o e-mail não é editável', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    // Act
    await aparelho.editarONome('Outro Nome', { email: perfilDoGoogle().email });
    // Assert
    expect((await cenario.lerContas()).map((c) => c.email)).toEqual([conta.email]);
  });
});

describe('BUG-02 com a confirmação do banco perdida, a resposta não nega a gravação', () => {
  test.for([
    {
      nome: 'CA-29 editar o nome',
      pedir: (a: Aparelho, _versao: string) => a.editarONome('Nome Novo'),
      gravou: async (a: Aparelho) => (await propriaConta(a)).nome === 'Nome Novo',
    },
    {
      nome: 'CA-26 definir a senha',
      pedir: (a: Aparelho, _versao: string) => a.definirOuTrocarASenha(SENHA),
      gravou: async (a: Aparelho) => (await propriaConta(a)).temSenha,
    },
    {
      nome: 'CA-24 aceitar os termos',
      semAceite: true,
      pedir: (a: Aparelho, versao: string) => a.aceitarOsTermos(versao),
      gravou: async (a: Aparelho) => !(await propriaConta(a)).faltaAceite,
    },
  ])('$nome: responde sem_confirmacao, e repetir é seguro', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho } = await (caso.semAceite ? usuarioSemAceite : usuarioComAceite)(cenario);
    const versao = await cenario.versaoAtualDosTermos();
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Awaited<ReturnType<typeof caso.pedir>>;
    try {
      resposta = await caso.pedir(aparelho, versao);
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert: aqui, o banco confirmou.
    expect(resposta.status).toBe(503);
    expect(resposta.json<CorpoDeErro>().codigo).toBe('sem_confirmacao');
    expect(await caso.gravou(aparelho)).toBe(true);
    esperarSucesso(await caso.pedir(aparelho, versao));
  });
});

describe('CA-30 sessão', () => {
  test.for([
    { nome: 'ausente', preparar: async (cenario: Cenario, _usuario: Usuario) => cenario.aparelho() },
    {
      nome: 'vencida',
      preparar: async (cenario: Cenario, usuario: Usuario) => {
        cenario.adiantarRelogio(30 * DIA + HORA);
        return usuario.aparelho;
      },
    },
    {
      nome: 'encerrada',
      preparar: async (_cenario: Cenario, usuario: Usuario) => {
        const antigo = usuario.aparelho.copiar();
        esperarSucesso(await usuario.aparelho.sair());
        return antigo;
      },
    },
    {
      nome: 'adulterada',
      preparar: async (_cenario: Cenario, usuario: Usuario) => {
        usuario.aparelho.adulterarSessao();
        return usuario.aparelho;
      },
    },
  ])('CA-30 com a sessão $nome, toda operação protegida responde 401, sem efeito', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const usuario = await usuarioSemAceite(cenario);
    const versao = await cenario.versaoAtualDosTermos();
    const aparelho = await caso.preparar(cenario, usuario);
    for (const operacao of PROTEGIDAS) {
      // Act
      const resposta = await operacao.pedir(aparelho.copiar(), versao);
      // Assert
      expect(resposta.status, operacao.nome).toBe(401);
      expect(resposta.json<CorpoDeErro>().codigo).toEqual(expect.any(String));
    }
    expect(await cenario.lerContas()).toEqual([usuario.conta]);
    expect(await cenario.lerAceites(usuario.conta.id)).toHaveLength(0);
  });

  test('CA-30 a sessão nasce valendo 30 dias e não guarda IP', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const aparelho = cenario.aparelho({ cabecalhos: { 'x-forwarded-for': '203.0.113.77' } });
    const perfil = perfilDoGoogle();
    // Act
    await aparelho.entrarComGoogle(perfil);
    // Assert
    const conta = await contaPorEmail(cenario, perfil.email);
    const [sessao] = await cenario.lerSessoes(conta.id);
    const duracao = sessao!.validaAte.getTime() - sessao!.entrouEm.getTime();
    expect(Math.abs(duracao - 30 * DIA)).toBeLessThan(HORA);
    const gravado = await cenario.despejarIdentidade();
    expect(gravado).not.toContain('203.0.113.77');
    expect(gravado).not.toContain('127.0.0.1');
  });

  test.for([
    { nome: '1 hora antes de 30 dias', espera: 30 * DIA - HORA, status: 200 },
    { nome: '1 hora depois de 30 dias', espera: 30 * DIA + HORA, status: 401 },
  ])('CA-30 sem uso, $nome a resposta é $status', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho } = await usuarioComAceite(cenario);
    cenario.adiantarRelogio(caso.espera);
    // Act e assert
    expect((await aparelho.verAPropriaConta()).status).toBe(caso.status);
  });

  test('CA-30 o uso renova a sessão', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const [original] = await cenario.lerSessoes(conta.id);
    cenario.adiantarRelogio(29 * DIA);
    expect((await aparelho.verAPropriaConta()).status).toBe(200);
    // Act: 58 dias depois do login.
    cenario.adiantarRelogio(29 * DIA);
    const resposta = await aparelho.verAPropriaConta();
    // Assert
    expect(resposta.status).toBe(200);
    const [renovada] = await cenario.lerSessoes(conta.id);
    expect(renovada!.validaAte.getTime()).toBeGreaterThan(original!.validaAte.getTime());
  });

  test.for([
    'https://malicioso.exemplo/anuncios',
    '//malicioso.exemplo',
    '/\\malicioso.exemplo',
    'javascript:alert(1)',
  ])('CA-30 página de origem fora do site (%s) é ignorada, e a pessoa vai para a lista', async (origem) => {
    // Arrange: com o aceite feito, o destino do retorno é a origem.
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComAceite(cenario);
    // Act
    const volta = await cenario.aparelho().entrarComGoogle(perfil, origem);
    // Assert
    expect(volta.destino.origin).toBe(new URL(cenario.urlDoSite).origin);
    expect(volta.destino.pathname).toBe('/');
  });

  test('CA-30 a página de origem do próprio site é respeitada no retorno', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComAceite(cenario);
    const origem = '/anuncios/01900000-0000-7000-8000-000000000000';
    // Act
    const volta = await cenario.aparelho().entrarComGoogle(perfil, origem);
    // Assert
    expect(volta.destino.origin).toBe(new URL(cenario.urlDoSite).origin);
    expect(volta.destino.pathname).toBe(origem);
  });

  test.for<PedidoDeFora>([
    { nome: 'editar o nome', criar: usuarioComAceite, pedir: (a) => a.editarONome('Nome Forjado') },
    { nome: 'definir a senha', criar: usuarioComAceite, pedir: (a) => a.definirOuTrocarASenha(SENHA) },
    { nome: 'aceitar os termos', criar: usuarioSemAceite, pedir: (a, _u, versao) => a.aceitarOsTermos(versao) },
    { nome: 'recusar os termos', criar: usuarioSemAceite, pedir: (a) => a.recusarOsTermos() },
    { nome: 'sair', criar: usuarioComAceite, pedir: (a) => a.sair() },
    { nome: 'sair de todos os aparelhos', criar: usuarioComAceite, pedir: (a) => a.sairDeTodosOsAparelhos() },
    { nome: 'entrar com senha', criar: usuarioComSenha, pedir: (a, u) => a.entrarComSenha(u.perfil.email, SENHA) },
  ])('CA-30 $nome vindo de outro site é recusado, sem efeito', async (caso) => {
    // Arrange: um pedido que, do próprio site, teria efeito. Os cookies são os verdadeiros.
    const cenario = await cenarioLimpo();
    const usuario = await caso.criar(cenario);
    const { id } = usuario.conta;
    const retrato = async () => ({
      contas: await cenario.lerContas(),
      sessoes: await cenario.lerSessoes(id),
      aceites: await cenario.lerAceites(id),
      senha: await cenario.lerHashDaSenha(id),
    });
    const versao = await cenario.versaoAtualDosTermos();
    const antes = await retrato();
    const forjado = usuario.aparelho.copiar({ origem: 'https://malicioso.exemplo' });
    // Act
    const resposta = await caso.pedir(forjado, usuario, versao);
    // Assert
    expect(resposta.status).toBeGreaterThanOrEqual(400);
    expect(resposta.status).toBeLessThan(500);
    expect(await retrato()).toEqual(antes);
  });
});

describe('CA-31 sair', () => {
  test('CA-31 "Sair" encerra só a sessão atual', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioComAceite(cenario);
    const segundo = await outroAparelho(cenario, perfil);
    const antigo = aparelho.copiar();
    // Act
    const resposta = await aparelho.sair();
    // Assert: nem o cookie guardado antes vale.
    esperarSucesso(resposta);
    expect((await antigo.verAPropriaConta()).status).toBe(401);
    expect((await segundo.verAPropriaConta()).status).toBe(200);
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(1);
  });

  test('CA-31 "Sair" sem sessão também é sucesso', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho } = await usuarioComAceite(cenario);
    esperarSucesso(await aparelho.sair());
    // Act e assert: de novo, e em um aparelho que nunca entrou.
    esperarSucesso(await aparelho.sair());
    esperarSucesso(await cenario.aparelho().sair());
  });

  test('CA-31 "Sair de todos os aparelhos" derruba todos no pedido seguinte, e só os da conta', async () => {
    // Arrange: sessões do Google e de senha.
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioComSenha(cenario);
    const comGoogle = await outroAparelho(cenario, perfil);
    const comSenha = cenario.aparelho();
    esperarSucesso(await comSenha.entrarComSenha(perfil.email, SENHA));
    const alheio = await usuarioComAceite(cenario);
    // Act
    const resposta = await aparelho.sairDeTodosOsAparelhos();
    // Assert
    esperarSucesso(resposta);
    for (const cada of [aparelho, comGoogle, comSenha]) {
      expect((await cada.verAPropriaConta()).status).toBe(401);
    }
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(0);
    expect((await alheio.aparelho.verAPropriaConta()).status).toBe(200);
  });
});

describe('CA-36 o papel não muda por pedido', () => {
  const FORJADO = { papel: PAPEL.administrador, role: 'admin' };

  test('CA-36 toda conta nova nasce como usuário', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    // Act
    const { conta } = await usuarioComAceite(cenario);
    // Assert
    expect(conta.papel).toBe(PAPEL.usuario);
  });

  test.for([
    { nome: 'editar o nome', pedir: (a: Aparelho, _versao: string) => a.editarONome('Outro Nome', FORJADO) },
    { nome: 'definir a senha', pedir: (a: Aparelho, _versao: string) => a.definirOuTrocarASenha(SENHA, undefined, FORJADO) },
    { nome: 'aceitar os termos', pedir: (a: Aparelho, versao: string) => a.aceitarOsTermos(versao, FORJADO) },
  ])('CA-36 informar o papel ao $nome não muda o papel', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComAceite(cenario);
    // Act: os campos a mais podem ser ignorados ou recusar o pedido.
    await caso.pedir(aparelho, await cenario.versaoAtualDosTermos());
    // Assert
    expect((await contaPorEmail(cenario, perfil.email)).papel).toBe(PAPEL.usuario);
  });

  test('CA-36 o papel concedido no banco permanece depois de novos pedidos e logins', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioComAceite(cenario);
    await cenario.concederPapelDeAdministrador(conta.id);
    // Act
    esperarSucesso(await aparelho.editarONome('Outro Nome'));
    await outroAparelho(cenario, perfil);
    // Assert
    expect((await contaPorEmail(cenario, perfil.email)).papel).toBe(PAPEL.administrador);
  });
});
