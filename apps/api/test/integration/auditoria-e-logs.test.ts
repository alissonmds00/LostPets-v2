// Registro de auditoria e logs: CA-32, CA-33 e CA-35.
import { randomUUID } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { CABECALHO_DO_CODIGO, CAMPO_DO_CODIGO_NO_LOG, type CorpoDeErro } from '../suporte/contrato.js';
import {
  ACAO,
  cenarioLimpo,
  DIA,
  errarASenha,
  esperarSucesso,
  MINUTO,
  OUTRA_SENHA,
  outroAparelho,
  perfilDoGoogle,
  RESULTADO,
  SENHA,
  SENHA_ERRADA,
  usuarioComAceite,
  usuarioComSenha,
  usuarioSemAceite,
  type Cenario,
  type FalhaDoGoogle,
  type OpcoesDoAparelho,
  type Usuario,
} from '../suporte/identidade.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const IP = '203.0.113.77';

interface Evento {
  nome: string;
  acao: string;
  resultado: string;
  preparar(cenario: Cenario): Promise<{
    contaId: string | null;
    agir(opcoes: OpcoesDoAparelho): Promise<unknown>;
  }>;
}

const EVENTOS: Evento[] = [
  {
    nome: 'login com o Google',
    acao: ACAO.login,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { conta, perfil } = await usuarioSemAceite(cenario);
      return { contaId: conta.id, agir: (o) => cenario.aparelho(o).entrarComGoogle(perfil) };
    },
  },
  {
    nome: 'login com senha',
    acao: ACAO.login,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { conta, perfil } = await usuarioComSenha(cenario);
      return { contaId: conta.id, agir: (o) => cenario.aparelho(o).entrarComSenha(perfil.email, SENHA) };
    },
  },
  {
    nome: 'falha de login com e-mail conhecido',
    acao: ACAO.falhaDeLogin,
    resultado: RESULTADO.falha,
    async preparar(cenario) {
      const { conta, perfil } = await usuarioComSenha(cenario);
      return { contaId: conta.id, agir: (o) => cenario.aparelho(o).entrarComSenha(perfil.email, SENHA_ERRADA) };
    },
  },
  {
    nome: 'falha de login com e-mail desconhecido',
    acao: ACAO.falhaDeLogin,
    resultado: RESULTADO.falha,
    async preparar(cenario) {
      return { contaId: null, agir: (o) => cenario.aparelho(o).entrarComSenha(perfilDoGoogle().email, SENHA_ERRADA) };
    },
  },
  {
    nome: 'login com o Google com e-mail não verificado',
    acao: ACAO.falhaDeLogin,
    resultado: RESULTADO.falha,
    async preparar(cenario) {
      const perfil = perfilDoGoogle({ emailVerificado: false });
      return { contaId: null, agir: (o) => cenario.aparelho(o).entrarComGoogle(perfil) };
    },
  },
  {
    // A conta dona do e-mail não é a de quem tentou entrar.
    nome: 'login com o Google com e-mail de outra conta',
    acao: ACAO.falhaDeLogin,
    resultado: RESULTADO.falha,
    async preparar(cenario) {
      const { perfil } = await usuarioComAceite(cenario);
      const intruso = perfilDoGoogle({ email: perfil.email });
      return { contaId: null, agir: (o) => cenario.aparelho(o).entrarComGoogle(intruso) };
    },
  },
  {
    nome: 'aceite',
    acao: ACAO.aceite,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { aparelho, conta } = await usuarioSemAceite(cenario);
      const versao = await cenario.versaoAtualDosTermos();
      return { contaId: conta.id, agir: (o) => aparelho.copiar(o).aceitarOsTermos(versao) };
    },
  },
  {
    nome: 'recusa',
    acao: ACAO.recusa,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { aparelho, conta } = await usuarioSemAceite(cenario);
      return { contaId: conta.id, agir: (o) => aparelho.copiar(o).recusarOsTermos() };
    },
  },
  {
    nome: 'senha definida',
    acao: ACAO.senhaDefinida,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { aparelho, conta } = await usuarioComAceite(cenario);
      return { contaId: conta.id, agir: (o) => aparelho.copiar(o).definirOuTrocarASenha(SENHA) };
    },
  },
  {
    nome: 'senha trocada',
    acao: ACAO.senhaTrocada,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { aparelho, conta } = await usuarioComSenha(cenario);
      return { contaId: conta.id, agir: (o) => aparelho.copiar(o).definirOuTrocarASenha(OUTRA_SENHA, SENHA) };
    },
  },
  {
    nome: 'nome alterado',
    acao: ACAO.nomeAlterado,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { aparelho, conta } = await usuarioComAceite(cenario);
      return { contaId: conta.id, agir: (o) => aparelho.copiar(o).editarONome('Nome Sentinela') };
    },
  },
  {
    nome: 'saída de todos os aparelhos',
    acao: ACAO.saidaDeTodos,
    resultado: RESULTADO.sucesso,
    async preparar(cenario) {
      const { aparelho, conta } = await usuarioComAceite(cenario);
      return { contaId: conta.id, agir: (o) => aparelho.copiar(o).sairDeTodosOsAparelhos() };
    },
  },
];

function seisMesesAtras(): number {
  const data = new Date();
  data.setUTCMonth(data.getUTCMonth() - 6);
  return data.getTime();
}

describe('CA-32 cada evento deixa um registro', () => {
  test.for(EVENTOS)('CA-32 $nome é registrado uma vez, sem dado pessoal', async (evento) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { contaId, agir } = await evento.preparar(cenario);
    const anteriores = new Set((await cenario.lerRegistros()).map((r) => r.id));
    const contas = await cenario.lerContas();
    const codigo = randomUUID();
    const antes = Date.now();
    // Act
    await agir({ cabecalhos: { [CABECALHO_DO_CODIGO]: codigo, 'x-forwarded-for': IP } });
    // Assert
    const novos = (await cenario.lerRegistros()).filter((r) => !anteriores.has(r.id));
    expect(novos).toHaveLength(1);
    const [registro] = novos;
    expect(registro).toMatchObject({ contaId, acao: evento.acao, resultado: evento.resultado });
    // No retorno do Google o navegador não manda o código: a API gera um.
    expect(registro!.codigoDaRequisicao).toMatch(UUID);
    if (!evento.nome.startsWith('login com o Google')) expect(registro!.codigoDaRequisicao).toBe(codigo);
    expect(registro!.momento.getTime()).toBeGreaterThanOrEqual(antes - 1_000);
    expect(registro!.momento.getTime()).toBeLessThanOrEqual(Date.now() + 1_000);
    const linha = JSON.stringify(registro!.linha);
    const pessoais = [IP, '127.0.0.1', '@exemplo.test', 'Maria da Silva', 'Nome Sentinela', SENHA, OUTRA_SENHA, SENHA_ERRADA];
    for (const trecho of [...pessoais, ...contas.map((c) => c.email)]) {
      expect(linha).not.toContain(trecho);
    }
  });

  test.for<{ nome: string; falha: FalhaDoGoogle }>([
    { nome: 'cancelamento', falha: 'cancelado' },
    { nome: 'Google fora do ar', falha: 'fora' },
    { nome: 'Google sem resposta', falha: 'lento' },
    { nome: 'resposta inválida do Google', falha: 'resposta-invalida' },
  ])('CA-32 $nome não gera registro', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    // Act
    await cenario.aparelho().entrarComGoogle(caso.falha);
    // Assert
    expect(await cenario.lerRegistros()).toHaveLength(0);
  });

  test('CA-32 o banco recusa alterar um registro', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const id = await cenario.gravarRegistroDeAuditoria(new Date());
    // Act e assert
    await expect(cenario.alterarRegistro(id)).rejects.toThrow();
  });

  test.for([
    { nome: 'de agora', momento: () => Date.now() },
    { nome: 'com um dia a menos de 6 meses', momento: () => seisMesesAtras() + DIA },
  ])('CA-32 o banco recusa apagar um registro $nome', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const id = await cenario.gravarRegistroDeAuditoria(new Date(caso.momento()));
    // Act e assert
    await expect(cenario.apagarRegistro(id)).rejects.toThrow();
    expect((await cenario.lerRegistros()).map((r) => r.id)).toContain(id);
  });

  test('CA-32 o banco permite apagar um registro com mais de 6 meses', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const id = await cenario.gravarRegistroDeAuditoria(new Date(seisMesesAtras() - DIA));
    // Act
    await cenario.apagarRegistro(id);
    // Assert
    expect((await cenario.lerRegistros()).map((r) => r.id)).not.toContain(id);
  });
});

/** Uma ação que altera dados, com o que deve continuar igual quando ela falha. */
interface Acao {
  nome: string;
  preparar(cenario: Cenario): Promise<{
    pedir(): Promise<{ status: number }>;
    conferirSemEfeito(): Promise<void>;
  }>;
}

/** Fotografia do que a ação poderia ter mudado. */
async function retrato(cenario: Cenario, usuario: Usuario) {
  const { id } = usuario.conta;
  return {
    contas: await cenario.lerContas(),
    sessoes: await cenario.lerSessoes(id),
    aceites: await cenario.lerAceites(id),
    senha: await cenario.lerHashDaSenha(id),
  };
}

/** `outra` sessão existe para flagrar o encerramento parcial. */
function acao(
  nome: string,
  criar: (cenario: Cenario) => Promise<Usuario>,
  pedir: (cenario: Cenario, usuario: Usuario, versao: string) => Promise<{ status: number }>,
): Acao {
  return {
    nome,
    async preparar(cenario) {
      const usuario = await criar(cenario);
      await outroAparelho(cenario, usuario.perfil);
      const versao = await cenario.versaoAtualDosTermos();
      const antes = await retrato(cenario, usuario);
      return {
        pedir: () => pedir(cenario, usuario, versao),
        conferirSemEfeito: async () => expect(await retrato(cenario, usuario)).toEqual(antes),
      };
    },
  };
}

const ACOES: Acao[] = [
  acao('entrar com senha', usuarioComSenha, (c, u) => c.aparelho().entrarComSenha(u.perfil.email, SENHA)),
  acao('aceitar os termos', usuarioSemAceite, (_c, u, versao) => u.aparelho.aceitarOsTermos(versao)),
  acao('recusar os termos', usuarioSemAceite, (_c, u) => u.aparelho.recusarOsTermos()),
  acao('editar o nome', usuarioComAceite, (_c, u) => u.aparelho.editarONome('Outro Nome')),
  acao('definir a senha', usuarioComAceite, (_c, u) => u.aparelho.definirOuTrocarASenha(SENHA)),
  acao('trocar a senha', usuarioComSenha, (_c, u) => u.aparelho.definirOuTrocarASenha(OUTRA_SENHA, SENHA)),
  acao('sair de todos os aparelhos', usuarioComAceite, (_c, u) => u.aparelho.sairDeTodosOsAparelhos()),
];

describe('CA-33 sem auditoria, a ação não acontece', () => {
  test.for(ACOES)('CA-33 $nome com a auditoria falhando responde 503, sem efeito', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { pedir, conferirSemEfeito } = await caso.preparar(cenario);
    const liberar = await cenario.impedirAuditoria();
    try {
      // Act
      const resposta = await pedir();
      // Assert
      expect(resposta.status).toBe(503);
    } finally {
      await liberar();
    }
    await conferirSemEfeito();
  });

  test.for([
    { nome: 'conta existente', existente: true },
    { nome: 'pessoa nova', existente: false },
  ])('CA-33 login com o Google de $nome, com a auditoria falhando, não abre sessão nem cria conta', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const perfil = caso.existente ? (await usuarioSemAceite(cenario)).perfil : perfilDoGoogle();
    const contas = await cenario.lerContas();
    const sessoes = await cenario.lerSessoes();
    const aparelho = cenario.aparelho();
    const liberar = await cenario.impedirAuditoria();
    try {
      // Act
      const volta = await aparelho.entrarComGoogle(perfil);
      // Assert: há uma saída clara, a tela Entrar com o motivo.
      expect(volta.tela).toBe('entrar');
      expect(volta.motivo).toBeTruthy();
    } finally {
      await liberar();
    }
    expect(await cenario.lerContas()).toEqual(contas);
    expect(await cenario.lerSessoes()).toEqual(sessoes);
    expect((await aparelho.verAPropriaConta()).status).toBe(401);
  });

  test('CA-33 senha errada com a auditoria falhando responde 503, igual para qualquer e-mail', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const comSenha = await usuarioComSenha(cenario);
    const semSenha = await usuarioComAceite(cenario);
    const emails = [comSenha.perfil.email, semSenha.perfil.email, perfilDoGoogle().email];
    const liberar = await cenario.impedirAuditoria();
    try {
      // Act
      const corpos: string[] = [];
      for (const email of emails) {
        const resposta = await cenario.aparelho().entrarComSenha(email, SENHA_ERRADA);
        expect(resposta.status).toBe(503);
        const { codigo, mensagem } = resposta.json<CorpoDeErro>();
        corpos.push(JSON.stringify({ codigo, mensagem }));
      }
      // Assert: mesmo corpo, fora o código da requisição.
      expect(new Set(corpos).size).toBe(1);
    } finally {
      await liberar();
    }
  });

  test.for([
    ...ACOES,
    acao('ver a própria conta', usuarioComAceite, (_c, u) => u.aparelho.verAPropriaConta()),
    acao('sair', usuarioComAceite, (_c, u) => u.aparelho.sair()),
  ])('CA-33 $nome com o banco fora do ar responde 503, sem efeito parcial', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { pedir, conferirSemEfeito } = await caso.preparar(cenario);
    await cenario.derrubarBanco();
    try {
      // Act
      const resposta = await pedir();
      // Assert: 503, e não 401, mesmo sem poder conferir a sessão.
      expect(resposta.status).toBe(503);
    } finally {
      await cenario.restaurarBanco();
    }
    await conferirSemEfeito();
  });

  test('CA-33 retorno do Google com o banco fora do ar volta a Entrar, sem conta nova', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const iniciado = await cenario.aparelho().iniciarLoginComGoogle();
    await cenario.derrubarBanco();
    try {
      // Act
      const volta = await iniciado.voltar(perfilDoGoogle());
      // Assert
      expect(volta.tela).toBe('entrar');
      expect(volta.motivo).toBeTruthy();
    } finally {
      await cenario.restaurarBanco();
    }
    expect(await cenario.lerContas()).toHaveLength(0);
  });
});

describe('CA-35 nada sensível em logs nem em URLs', () => {
  /** E-mail, senha, código e chaves do Google, e identificadores de sessão. */
  function segredos(cenario: Cenario, emails: string[], sessoes: string[]): string[] {
    const lista = [
      ...emails,
      SENHA,
      OUTRA_SENHA,
      SENHA_ERRADA,
      ...sessoes,
      ...cenario.google.codigosEmitidos(),
      ...cenario.google.chavesEmitidas(),
    ];
    return [...lista, ...lista.map(encodeURIComponent)];
  }

  function esperarAusentes(texto: string, proibidos: string[]) {
    expect(proibidos.length).toBeGreaterThan(0);
    for (const trecho of proibidos) expect(texto).not.toContain(trecho);
  }

  test('CA-35 os logs de todos os sucessos não trazem e-mail, senha, código nem sessão', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const recusante = await usuarioSemAceite(cenario);
    // Act: o caminho inteiro da conta.
    esperarSucesso(await recusante.aparelho.recusarOsTermos());
    const { aparelho, perfil } = await usuarioComSenha(cenario);
    const comSenha = cenario.aparelho();
    esperarSucesso(await comSenha.entrarComSenha(perfil.email, SENHA));
    esperarSucesso(await aparelho.definirOuTrocarASenha(OUTRA_SENHA));
    esperarSucesso(await aparelho.editarONome('Outro Nome'));
    esperarSucesso(await aparelho.verAPropriaConta());
    esperarSucesso(await aparelho.sair());
    const ultimo = await outroAparelho(cenario, perfil);
    esperarSucesso(await ultimo.sairDeTodosOsAparelhos());
    // Assert
    const sessoes = [recusante.aparelho, aparelho, comSenha, ultimo].flatMap((a) => a.identificadoresDeSessao());
    const logs = cenario.lerLogs().join('\n');
    expect(logs).not.toBe('');
    esperarAusentes(logs, segredos(cenario, [perfil.email, recusante.perfil.email], sessoes));
  });

  test('CA-35 os logs de todas as falhas não trazem e-mail, senha, código nem sessão', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComSenha(cenario);
    const desconhecido = perfilDoGoogle();
    const intruso = perfilDoGoogle({ email: perfil.email });
    const naoVerificado = perfilDoGoogle({ emailVerificado: false });
    // Act
    await cenario.aparelho().entrarComGoogle('cancelado');
    await cenario.aparelho().entrarComGoogle('resposta-invalida');
    await cenario.aparelho().entrarComGoogle(naoVerificado);
    await cenario.aparelho().entrarComGoogle(intruso);
    await cenario.aparelho().entrarComSenha(desconhecido.email, SENHA_ERRADA);
    await errarASenha(cenario, perfil.email, 6);
    await aparelho.editarONome('A');
    await aparelho.aceitarOsTermos('1999-01-01');
    cenario.adiantarRelogio(11 * MINUTO);
    await aparelho.definirOuTrocarASenha(OUTRA_SENHA);
    const liberar = await cenario.impedirAuditoria();
    try {
      expect((await aparelho.editarONome('Outro Nome')).status).toBe(503);
    } finally {
      await liberar();
    }
    await cenario.derrubarBanco();
    try {
      expect((await aparelho.verAPropriaConta()).status).toBe(503);
    } finally {
      await cenario.restaurarBanco();
    }
    await cenario.aparelho().entrarComGoogle('fora');
    // As falhas do nosso lado no login: cada uma deixa a causa.
    const causasDe = async (pedir: () => Promise<unknown>) => {
      const anteriores = cenario.lerLogs().length;
      await pedir();
      const erros = cenario
        .lerLogs()
        .slice(anteriores)
        .map((linha) => JSON.parse(linha) as Record<string, unknown>)
        .filter((linha) => linha.level === 50);
      for (const erro of erros) expect(erro[CAMPO_DO_CODIGO_NO_LOG]).toMatch(UUID);
      return erros.map((erro) => erro.msg).join('\n');
    };
    const semAuditoria = await cenario.impedirAuditoria();
    try {
      // P0001 é a recusa do banco à auditoria.
      expect(await causasDe(() => cenario.aparelho().entrarComGoogle(perfil))).toContain('P0001');
      expect(await causasDe(() => cenario.aparelho().entrarComGoogle(perfilDoGoogle()))).toContain('P0001');
      expect(await causasDe(() => cenario.aparelho().entrarComSenha(perfil.email, SENHA_ERRADA))).toContain('P0001');
    } finally {
      await semAuditoria();
    }
    const iniciado = await cenario.aparelho().iniciarLoginComGoogle();
    await cenario.derrubarBanco();
    try {
      expect(await causasDe(() => iniciado.voltar(perfilDoGoogle({ email: perfil.email })))).toContain('ECONNREFUSED');
      expect(await causasDe(() => cenario.aparelho().entrarComSenha(perfil.email, SENHA))).toContain('ECONNREFUSED');
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    const emails = [perfil.email, desconhecido.email, naoVerificado.email];
    const logs = cenario.lerLogs().join('\n');
    expect(logs).not.toBe('');
    esperarAusentes(logs, segredos(cenario, emails, aparelho.identificadoresDeSessao()));
    // A causa da falha fica, sem a consulta nem os valores dela.
    expect(logs).not.toMatch(/Failed query|params/i);
  });

  test('CA-35 os redirecionamentos não levam e-mail, senha nem sessão na URL', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComSenha(cenario);
    // Act
    const voltas = [
      await aparelho.entrarComGoogle(perfil),
      await cenario.aparelho().entrarComGoogle(perfilDoGoogle()),
      await cenario.aparelho().entrarComGoogle(perfilDoGoogle({ email: perfil.email })),
      await cenario.aparelho().entrarComGoogle('cancelado'),
    ];
    // Assert: o código do Google só existe na chegada, nunca no destino.
    const urls = voltas.map((volta) => volta.destino.href).join('\n');
    esperarAusentes(urls, segredos(cenario, [perfil.email], aparelho.identificadoresDeSessao()));
  });
});
