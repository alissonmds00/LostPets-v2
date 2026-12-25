// Login com o Google: CA-20, CA-21 e CA-22. O Google é simulado na rede da API.
import { describe, expect, test } from 'vitest';
import {
  cenarioLimpo,
  contaPorEmail,
  esperarSucesso,
  PAPEL,
  perfilDoGoogle,
  propriaConta,
  usuarioComAceite,
  usuarioSemAceite,
  type Cenario,
  type FalhaDoGoogle,
  type VoltaDoGoogle,
} from '../suporte/identidade.js';

const ORIGEM = '/anuncios/abc?de=lista';

describe('CA-20 a conta nasce pelo Google', () => {
  test('CA-20 o retorno de uma pessoa nova cria a conta e a sessão e leva aos termos', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const aparelho = cenario.aparelho();
    const perfil = perfilDoGoogle();
    // Act
    const volta = await aparelho.entrarComGoogle(perfil);
    // Assert
    expect(volta.tela).toBe('termos');
    expect(await cenario.lerContas()).toHaveLength(1);
    const conta = await contaPorEmail(cenario, perfil.email);
    expect(conta).toMatchObject({ nome: perfil.nome, papel: PAPEL.usuario });
    expect(await cenario.lerCredenciais(conta.id)).toEqual(['google']);
    const sessoes = await cenario.lerSessoes(conta.id);
    expect(sessoes.map((sessao) => sessao.meio)).toEqual(['google']);
    expect((await aparelho.verAPropriaConta()).status).toBe(200);
    // As chaves que o Google devolve não são guardadas.
    const gravado = await cenario.despejarIdentidade();
    for (const chave of cenario.google.chavesEmitidas()) {
      expect(gravado).not.toContain(chave);
    }
  });

  test.for([
    { nome: 'sem aceite, leva aos termos', aceitou: false, tela: 'termos' },
    { nome: 'com aceite, leva à origem', aceitou: true, tela: 'origem' },
  ] as const)('CA-20 entrar de novo não cria outra conta: $nome', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const criar = caso.aceitou ? usuarioComAceite : usuarioSemAceite;
    const { perfil, conta } = await criar(cenario);
    // Act
    const volta = await cenario.aparelho().entrarComGoogle(perfil);
    // Assert
    expect(volta.tela).toBe(caso.tela);
    expect((await cenario.lerContas()).map((c) => c.id)).toEqual([conta.id]);
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(2);
  });

  test('CA-20 dois retornos simultâneos da mesma pessoa nova criam uma só conta', async () => {
    // Arrange: os dois logins já foram iniciados.
    const cenario = await cenarioLimpo();
    const perfil = perfilDoGoogle();
    const iniciados = [
      await cenario.aparelho().iniciarLoginComGoogle(),
      await cenario.aparelho().iniciarLoginComGoogle(),
    ];
    // Act
    const voltas = await Promise.all(iniciados.map((iniciado) => iniciado.voltar(perfil)));
    // Assert: nenhum termina em erro cru, e há uma conta só.
    for (const volta of voltas) {
      expect(volta.status).toBeGreaterThanOrEqual(300);
      expect(volta.status).toBeLessThan(400);
    }
    expect(await cenario.lerContas()).toHaveLength(1);
  });

  test.for([
    { nome: 'vazio', recebido: '' },
    { nome: 'só espaços', recebido: '     ' },
    { nome: 'com 1 caractere', recebido: 'A' },
    { nome: 'com 61 caracteres', recebido: 'x'.repeat(61) },
  ])('CA-20 nome do Google $nome: a conta nasce com um nome válido, editável depois', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    // Act
    const { aparelho, conta } = await usuarioComAceite(cenario, { nome: caso.recebido });
    // Assert
    expect(conta.nome.trim()).toBe(conta.nome);
    expect(conta.nome.length).toBeGreaterThanOrEqual(2);
    expect(conta.nome.length).toBeLessThanOrEqual(60);
    esperarSucesso(await aparelho.editarONome('Nome Escolhido'));
    expect((await propriaConta(aparelho)).nome).toBe('Nome Escolhido');
  });
});

describe('CA-21 o Google não confirmou a pessoa', () => {
  test.for<{ nome: string; falha: FalhaDoGoogle }>([
    { nome: 'a pessoa cancelou', falha: 'cancelado' },
    { nome: 'o Google está fora do ar', falha: 'fora' },
    { nome: 'a resposta do Google é inválida', falha: 'resposta-invalida' },
  ])('CA-21 $nome: volta a Entrar com o motivo, sem conta nem sessão', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const aparelho = cenario.aparelho();
    // Act
    const volta = await aparelho.entrarComGoogle(caso.falha);
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(volta.motivo).toBeTruthy();
    expect(await cenario.lerContas()).toHaveLength(0);
    expect(await cenario.lerSessoes()).toHaveLength(0);
    expect((await aparelho.verAPropriaConta()).status).toBe(401);
  });

  test('CA-21 a API desiste do Google depois de 10 s sem resposta, sem conta nem sessão', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const iniciado = await cenario.aparelho().iniciarLoginComGoogle();
    const inicio = performance.now();
    // Act
    const volta = await iniciado.voltar('lento');
    // Assert
    const espera = performance.now() - inicio;
    expect(espera).toBeGreaterThan(9_000);
    expect(espera).toBeLessThan(15_000);
    expect(volta.tela).toBe('entrar');
    expect(volta.motivo).toBeTruthy();
    expect(await cenario.lerContas()).toHaveLength(0);
    expect(await cenario.lerSessoes()).toHaveLength(0);
  });

  test('CA-21 e-mail não verificado é recusado, sem conta nem sessão', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const motivoDoCancelamento = (await cenario.aparelho().entrarComGoogle('cancelado')).motivo;
    // Act
    const volta = await cenario.aparelho().entrarComGoogle(perfilDoGoogle({ emailVerificado: false }));
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(volta.motivo).toBeTruthy();
    expect(volta.motivo).not.toBe(motivoDoCancelamento);
    expect(await cenario.lerContas()).toHaveLength(0);
    expect(await cenario.lerSessoes()).toHaveLength(0);
  });

  test('CA-21 e-mail não verificado não abre sessão nem em conta existente', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil, conta } = await usuarioComAceite(cenario);
    // Act
    const volta = await cenario.aparelho().entrarComGoogle({ ...perfil, emailVerificado: false });
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(1);
  });

  test('CA-21 e-mail não verificado e já em uso, com identificador novo, não revela que há conta', async () => {
    // Arrange: a recusa com um e-mail livre é a referência.
    const cenario = await cenarioLimpo();
    const { perfil, conta } = await usuarioComAceite(cenario);
    const livre = await cenario.aparelho().entrarComGoogle(perfilDoGoogle({ emailVerificado: false }));
    const registrosAntes = (await cenario.lerRegistros()).length;
    // Act
    const volta = await cenario
      .aparelho()
      .entrarComGoogle(perfilDoGoogle({ email: perfil.email, emailVerificado: false }));
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(volta.motivo).toBe(livre.motivo);
    expect(await cenario.lerContas()).toEqual([conta]);
    expect((await cenario.lerRegistros()).slice(registrosAntes)).toEqual([
      expect.objectContaining({ acao: 'falha_de_login', contaId: null }),
    ]);
  });

  test('CA-21 um retorno repetido é recusado, sem sessão nova', async () => {
    // Arrange: o primeiro retorno deu certo.
    const cenario = await cenarioLimpo();
    const iniciado = await cenario.aparelho().iniciarLoginComGoogle();
    const perfil = perfilDoGoogle();
    await iniciado.voltar(perfil);
    // Act
    const repetida = await iniciado.voltar(perfil);
    // Assert
    expect(repetida.tela).toBe('entrar');
    expect(await cenario.lerContas()).toHaveLength(1);
    expect(await cenario.lerSessoes()).toHaveLength(1);
  });

  test('CA-21 um retorno sem início correspondente é recusado, sem sessão', async () => {
    // Arrange: o login começou em um aparelho e o retorno chega em outro, sem os cookies dele.
    const cenario = await cenarioLimpo();
    const iniciado = await cenario.aparelho().iniciarLoginComGoogle();
    const outro = cenario.aparelho();
    // Act
    const volta = await iniciado.voltar(perfilDoGoogle(), outro);
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(await cenario.lerContas()).toHaveLength(0);
    expect((await outro.verAPropriaConta()).status).toBe(401);
  });

  test.for<{ nome: string; falhar(cenario: Cenario): Promise<VoltaDoGoogle> }>([
    {
      nome: 'a pessoa cancelou',
      falhar: (cenario) => cenario.aparelho().entrarComGoogle('cancelado', ORIGEM),
    },
    {
      nome: 'o retorno é repetido',
      async falhar(cenario) {
        const iniciado = await cenario.aparelho().iniciarLoginComGoogle(ORIGEM);
        const perfil = perfilDoGoogle();
        await iniciado.voltar(perfil);
        return iniciado.voltar(perfil);
      },
    },
    {
      nome: 'a auditoria falha em uma conta existente',
      async falhar(cenario) {
        const { perfil } = await usuarioComAceite(cenario);
        const liberar = await cenario.impedirAuditoria();
        try {
          return await cenario.aparelho().entrarComGoogle(perfil, ORIGEM);
        } finally {
          await liberar();
        }
      },
    },
    {
      nome: 'o banco está fora do ar',
      async falhar(cenario) {
        const iniciado = await cenario.aparelho().iniciarLoginComGoogle(ORIGEM);
        await cenario.derrubarBanco();
        try {
          return await iniciado.voltar(perfilDoGoogle());
        } finally {
          await cenario.restaurarBanco();
        }
      },
    },
  ])('CA-21 $nome: a página de origem vai junto para Entrar', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    // Act
    const volta = await caso.falhar(cenario);
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(volta.destino.searchParams.get('origem')).toBe(ORIGEM);
  });
});

describe('CA-22 a conta é reconhecida pelo identificador do Google', () => {
  test.for([
    { nome: 'igual', mudar: (email: string) => email },
    { nome: 'com outras maiúsculas', mudar: (email: string) => email.toUpperCase() },
  ])('CA-22 e-mail $nome com outro identificador é recusado, sem ligar as contas', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil, conta } = await usuarioComAceite(cenario);
    const motivoDoCancelamento = (await cenario.aparelho().entrarComGoogle('cancelado')).motivo;
    const intruso = cenario.aparelho();
    // Act
    const volta = await intruso.entrarComGoogle(perfilDoGoogle({ email: caso.mudar(perfil.email) }));
    // Assert: o motivo é próprio, para a tela sugerir outra conta Google.
    expect(volta.tela).toBe('entrar');
    expect(volta.motivo).toBeTruthy();
    expect(volta.motivo).not.toBe(motivoDoCancelamento);
    expect(await cenario.lerContas()).toEqual([conta]);
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(1);
    expect((await intruso.verAPropriaConta()).status).toBe(401);
  });

  test('CA-22 CA-32 dois primeiros logins simultâneos com o mesmo e-mail: o segundo é recusado e auditado', async () => {
    // Arrange: identificadores diferentes, os dois já iniciados.
    const cenario = await cenarioLimpo();
    const perfil = perfilDoGoogle();
    const outro = perfilDoGoogle({ email: perfil.email });
    const iniciados = [
      await cenario.aparelho().iniciarLoginComGoogle(),
      await cenario.aparelho().iniciarLoginComGoogle(),
    ];
    const desfazer = await cenario.atrasarContasNovas();
    let voltas: VoltaDoGoogle[];
    try {
      // Act
      voltas = await Promise.all([iniciados[0]!.voltar(perfil), iniciados[1]!.voltar(outro)]);
    } finally {
      await desfazer();
    }
    // Assert: um entra, e o outro lê o mesmo que leria depois.
    expect(voltas.map((volta) => volta.tela).sort()).toEqual(['entrar', 'termos']);
    const depois = await cenario.aparelho().entrarComGoogle(perfilDoGoogle({ email: perfil.email }));
    expect(voltas.find((volta) => volta.tela === 'entrar')!.motivo).toBe(depois.motivo);
    expect(await cenario.lerContas()).toHaveLength(1);
    expect((await cenario.lerRegistros()).filter((r) => r.acao === 'falha_de_login')).toHaveLength(2);
  });

  test('CA-22 o mesmo identificador com e-mail novo atualiza o e-mail da mesma conta', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil, conta } = await usuarioComAceite(cenario);
    const novo = perfilDoGoogle().email;
    // Act
    const volta = await cenario.aparelho().entrarComGoogle({ ...perfil, email: novo });
    // Assert
    expect(volta.tela).toBe('origem');
    expect(await cenario.lerContas()).toEqual([{ ...conta, email: novo }]);
  });

  test('CA-22 e-mail novo já usado por outra conta é recusado, sem alterar nenhuma das duas', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const uma = await usuarioComAceite(cenario);
    const outra = await usuarioComAceite(cenario);
    const aparelho = cenario.aparelho();
    // Act
    const volta = await aparelho.entrarComGoogle({ ...uma.perfil, email: outra.perfil.email });
    // Assert
    expect(volta.tela).toBe('entrar');
    expect(await contaPorEmail(cenario, uma.perfil.email)).toEqual(uma.conta);
    expect(await contaPorEmail(cenario, outra.perfil.email)).toEqual(outra.conta);
    expect(await cenario.lerContas()).toHaveLength(2);
    expect((await aparelho.verAPropriaConta()).status).toBe(401);
  });
});
