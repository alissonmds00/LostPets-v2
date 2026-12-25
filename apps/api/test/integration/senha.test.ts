// Definir, trocar e usar a senha: CA-26, CA-27 e CA-28.
import { describe, expect, test } from 'vitest';
import type { CorpoDeErro } from '../suporte/contrato.js';
import {
  cenarioLimpo,
  errarASenha,
  esperarSucesso,
  MINUTO,
  OUTRA_SENHA,
  outroAparelho,
  perfilDoGoogle,
  propriaConta,
  SENHA,
  SENHA_ERRADA,
  usuarioComAceite,
  usuarioComSenha,
  type Aparelho,
  type Cenario,
} from '../suporte/identidade.js';

async function entra(cenario: Cenario, email: string, senha: string): Promise<boolean> {
  const aparelho = cenario.aparelho();
  const resposta = await aparelho.entrarComSenha(email, senha);
  if (resposta.status !== 401) esperarSucesso(resposta);
  return resposta.status !== 401;
}

async function abrirSessaoComSenha(cenario: Cenario, email: string): Promise<Aparelho> {
  const aparelho = cenario.aparelho();
  esperarSucesso(await aparelho.entrarComSenha(email, SENHA));
  return aparelho;
}

describe('CA-26 definir a primeira senha', () => {
  test('CA-26 com login recente do Google, define a senha e entra com e-mail e senha', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, conta, perfil } = await usuarioComAceite(cenario);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(SENHA);
    // Assert
    esperarSucesso(resposta);
    expect((await propriaConta(aparelho)).temSenha).toBe(true);
    expect(await cenario.lerCredenciais(conta.id)).toEqual(expect.arrayContaining(['google', 'senha']));
    // Só o hash é gravado.
    expect(await cenario.despejarIdentidade()).not.toContain(SENHA);
    const comSenha = await abrirSessaoComSenha(cenario, perfil.email);
    expect((await comSenha.verAPropriaConta()).status).toBe(200);
    expect((await cenario.lerSessoes(conta.id)).map((s) => s.meio)).toContain('senha');
  });

  test.for([
    { tamanho: 11, aceita: false },
    { tamanho: 12, aceita: true },
    { tamanho: 128, aceita: true },
    { tamanho: 129, aceita: false },
  ])('CA-26 senha de $tamanho caracteres: aceita = $aceita', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComAceite(cenario);
    const senha = 'a'.repeat(caso.tamanho);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(senha);
    // Assert
    if (caso.aceita) {
      esperarSucesso(resposta);
      expect(await entra(cenario, perfil.email, senha)).toBe(true);
    } else {
      expect(resposta.status).toBe(400);
      expect(resposta.json<CorpoDeErro>().mensagem).toMatch(/12|128|caracteres/);
      expect((await propriaConta(aparelho)).temSenha).toBe(false);
    }
  });

  test.for([
    { nome: 'só letras iguais', senha: 'aaaaaaaaaaaa' },
    { nome: 'só algarismos', senha: '123456789012' },
    { nome: 'com espaços e acentos', senha: 'ção e maçã no pé' },
  ])('CA-26 não há outra regra de composição: $nome é aceita', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComAceite(cenario);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(caso.senha);
    // Assert
    esperarSucesso(resposta);
    expect(await entra(cenario, perfil.email, caso.senha)).toBe(true);
  });

  test.for([
    { minutos: 9, aceita: true },
    { minutos: 11, aceita: false },
  ])('CA-26 primeira senha $minutos minutos depois do login: aceita = $aceita', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { aparelho } = await usuarioComAceite(cenario);
    cenario.adiantarRelogio(caso.minutos * MINUTO);
    expect((await propriaConta(aparelho)).loginRecenteComGoogle).toBe(caso.aceita);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(SENHA);
    // Assert
    if (caso.aceita) {
      esperarSucesso(resposta);
    } else {
      expect(resposta.status).toBe(403);
      expect((await propriaConta(aparelho)).temSenha).toBe(false);
    }
  });

  test('CA-26 o e-mail com maiúsculas e espaços nas pontas é o mesmo e-mail', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    // Act
    const resposta = await cenario.aparelho().entrarComSenha(`  ${perfil.email.toUpperCase()}  `, SENHA);
    // Assert
    esperarSucesso(resposta);
  });
});

describe('CA-27 entrar com senha não revela quem tem conta', () => {
  test('CA-27 e-mail inexistente, conta sem senha, senha errada e bloqueada têm a mesma resposta', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const comSenha = await usuarioComSenha(cenario);
    const semSenha = await usuarioComAceite(cenario);
    const bloqueada = await usuarioComSenha(cenario);
    await errarASenha(cenario, bloqueada.perfil.email, 5);
    const inexistente = perfilDoGoogle().email;
    // Act
    const respostas = [
      await cenario.aparelho().entrarComSenha(inexistente, SENHA),
      await cenario.aparelho().entrarComSenha(semSenha.perfil.email, SENHA),
      await cenario.aparelho().entrarComSenha(comSenha.perfil.email, SENHA_ERRADA),
      await cenario.aparelho().entrarComSenha(bloqueada.perfil.email, SENHA),
    ];
    // Assert: mesmo status e mesmo corpo, fora o código da requisição.
    const corpos = respostas.map((resposta) => {
      expect(resposta.status).toBe(401);
      const { codigo, mensagem } = resposta.json<CorpoDeErro>();
      return { codigo, mensagem };
    });
    expect(new Set(corpos.map((corpo) => JSON.stringify(corpo))).size).toBe(1);
    expect(corpos[0]!.mensagem).toMatch(/tentativa|limite/i);
    expect(corpos[0]!.mensagem).toMatch(/Google/);
    // A conta só nasce pelo Google.
    expect((await cenario.lerContas()).map((c) => c.email)).not.toContain(inexistente);
  });

  test.for([
    { nome: 'sem nada', email: undefined, senha: undefined },
    { nome: 'sem a senha', email: 'pessoa@exemplo.test', senha: undefined },
    { nome: 'sem o e-mail', email: undefined, senha: SENHA },
    { nome: 'com e-mail que não é e-mail', email: 'pessoa', senha: SENHA },
  ])('CA-27 pedido $nome responde 400', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    // Act
    const resposta = await cenario.aparelho().entrarComSenha(caso.email, caso.senha);
    // Assert
    expect(resposta.status).toBe(400);
  });

  test.for([
    { erros: 4, entraComACorreta: true },
    { erros: 5, entraComACorreta: false },
  ])('CA-27 depois de $erros erros, a senha correta entra = $entraComACorreta', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    await errarASenha(cenario, perfil.email, caso.erros);
    // Act e assert
    expect(await entra(cenario, perfil.email, SENHA)).toBe(caso.entraComACorreta);
  });

  test('CA-27 o bloqueio não impede o Google nem atinge outra conta', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const bloqueada = await usuarioComSenha(cenario);
    const outra = await usuarioComSenha(cenario);
    await errarASenha(cenario, bloqueada.perfil.email, 5);
    // Act
    const volta = await cenario.aparelho().entrarComGoogle(bloqueada.perfil);
    // Assert
    expect(volta.tela).toBe('origem');
    expect(await entra(cenario, outra.perfil.email, SENHA)).toBe(true);
  });

  test.for([
    { nome: '10 s antes de 15 minutos', espera: 15 * MINUTO - 10_000, entraComACorreta: false },
    { nome: '10 s depois de 15 minutos', espera: 15 * MINUTO + 10_000, entraComACorreta: true },
  ])('CA-27 $nome do quinto erro, a senha correta entra = $entraComACorreta', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    await errarASenha(cenario, perfil.email, 5);
    cenario.adiantarRelogio(caso.espera);
    // Act e assert
    expect(await entra(cenario, perfil.email, SENHA)).toBe(caso.entraComACorreta);
  });

  test('CA-27 erros separados por mais de 15 minutos não somam', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    await errarASenha(cenario, perfil.email, 4);
    cenario.adiantarRelogio(16 * MINUTO);
    await errarASenha(cenario, perfil.email, 1);
    // Act e assert
    expect(await entra(cenario, perfil.email, SENHA)).toBe(true);
  });

  test('CA-27 entrar com a senha certa zera a contagem de erros', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    await errarASenha(cenario, perfil.email, 4);
    expect(await entra(cenario, perfil.email, SENHA)).toBe(true);
    // Act
    await errarASenha(cenario, perfil.email, 4);
    // Assert: seriam 8 erros em 15 minutos.
    expect(await entra(cenario, perfil.email, SENHA)).toBe(true);
  });

  test('CA-27 outra senha, definida depois de confirmar com o Google, desfaz o bloqueio e zera a contagem', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    await errarASenha(cenario, perfil.email, 5);
    const aparelho = await outroAparelho(cenario, perfil);
    // Só entrar com o Google não desbloqueia a senha.
    expect(await entra(cenario, perfil.email, SENHA)).toBe(false);
    // Act
    esperarSucesso(await aparelho.definirOuTrocarASenha(OUTRA_SENHA));
    // Assert
    await errarASenha(cenario, perfil.email, 4);
    expect(await entra(cenario, perfil.email, OUTRA_SENHA)).toBe(true);
  });

  test('CA-27 erros em paralelo contam todos para o limite', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    // Act
    const respostas = await Promise.all(
      Array.from({ length: 10 }, () => cenario.aparelho().entrarComSenha(perfil.email, SENHA_ERRADA)),
    );
    // Assert: nenhuma contagem se perde.
    expect(respostas.map((r) => r.status)).toEqual(Array(10).fill(401));
    expect(await entra(cenario, perfil.email, SENHA)).toBe(false);
  });

  test('CA-27 o tempo de resposta não separa conta existente de inexistente', async () => {
    // Arrange: 4 erros por conta, para nenhuma ficar bloqueada.
    const cenario = await cenarioLimpo();
    const emails: string[] = [];
    for (let i = 0; i < 5; i++) emails.push((await usuarioComSenha(cenario)).perfil.email);
    const medir = async (email: string) => {
      const inicio = performance.now();
      expect((await cenario.aparelho().entrarComSenha(email, SENHA_ERRADA)).status).toBe(401);
      return performance.now() - inicio;
    };
    const mediana = (tempos: number[]) => tempos.sort((a, b) => a - b)[Math.floor(tempos.length / 2)]!;
    // Act: intercalados, para o ruído atingir os dois lados.
    const existentes: number[] = [];
    const inexistentes: number[] = [];
    for (let i = 0; i < 20; i++) {
      existentes.push(await medir(emails[i % emails.length]!));
      inexistentes.push(await medir(perfilDoGoogle().email));
    }
    // Assert: a tolerância (de metade ao dobro) é suposição; a spec não dá número.
    const razao = mediana(inexistentes) / mediana(existentes);
    expect(razao).toBeGreaterThan(0.5);
    expect(razao).toBeLessThan(2);
  });
});

describe('CA-28 trocar a senha', () => {
  test('CA-28 com a senha atual, a nova passa a valer e a antiga deixa de valer', async () => {
    // Arrange: sessão aberta com senha.
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    const aparelho = await abrirSessaoComSenha(cenario, perfil.email);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(OUTRA_SENHA, SENHA);
    // Assert
    esperarSucesso(resposta);
    expect(await entra(cenario, perfil.email, SENHA)).toBe(false);
    expect(await entra(cenario, perfil.email, OUTRA_SENHA)).toBe(true);
  });

  test('CA-28 com a senha atual errada, nada muda e a sessão continua', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    const aparelho = await abrirSessaoComSenha(cenario, perfil.email);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(OUTRA_SENHA, SENHA_ERRADA);
    // Assert: a spec não fixa qual destes status.
    expect([400, 401, 403]).toContain(resposta.status);
    expect((await aparelho.verAPropriaConta()).status).toBe(200);
    expect(await entra(cenario, perfil.email, SENHA)).toBe(true);
  });

  test.for([
    { minutos: 9, aceita: true },
    { minutos: 11, aceita: false },
  ])('CA-28 troca sem a atual $minutos minutos depois do Google: aceita = $aceita', async (caso) => {
    // Arrange: a sessão do Google em que a senha foi definida.
    const cenario = await cenarioLimpo();
    const { aparelho, perfil } = await usuarioComSenha(cenario);
    cenario.adiantarRelogio(caso.minutos * MINUTO);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(OUTRA_SENHA);
    // Assert
    if (caso.aceita) esperarSucesso(resposta);
    else expect(resposta.status).toBe(403);
    expect(await entra(cenario, perfil.email, OUTRA_SENHA)).toBe(caso.aceita);
  });

  test('CA-28 troca sem a atual, em sessão aberta com senha, é recusada', async () => {
    // Arrange: a sessão acabou de ser aberta, mas não pelo Google.
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    const aparelho = await abrirSessaoComSenha(cenario, perfil.email);
    expect((await propriaConta(aparelho)).loginRecenteComGoogle).toBe(false);
    // Act
    const resposta = await aparelho.definirOuTrocarASenha(OUTRA_SENHA);
    // Assert
    expect(resposta.status).toBe(403);
    expect(await entra(cenario, perfil.email, SENHA)).toBe(true);
  });

  test('CA-28 errar a senha atual conta para o mesmo limite do login', async () => {
    // Arrange
    const cenario = await cenarioLimpo();
    const { perfil } = await usuarioComSenha(cenario);
    const aparelho = await abrirSessaoComSenha(cenario, perfil.email);
    // Act
    for (let i = 0; i < 5; i++) await aparelho.definirOuTrocarASenha(OUTRA_SENHA, SENHA_ERRADA);
    // Assert: bloqueia o login e também a troca com a senha correta.
    expect(await entra(cenario, perfil.email, SENHA)).toBe(false);
    const resposta = await aparelho.definirOuTrocarASenha(OUTRA_SENHA, SENHA);
    expect([400, 401, 403]).toContain(resposta.status);
  });

  test.for([
    { nome: 'definir', jaTemSenha: false },
    { nome: 'trocar', jaTemSenha: true },
  ])('CA-28 $nome a senha encerra as outras sessões e mantém a atual', async (caso) => {
    // Arrange
    const cenario = await cenarioLimpo();
    const criar = caso.jaTemSenha ? usuarioComSenha : usuarioComAceite;
    const { aparelho, conta, perfil } = await criar(cenario);
    const outros = [await outroAparelho(cenario, perfil), await outroAparelho(cenario, perfil)];
    // Act
    esperarSucesso(await aparelho.definirOuTrocarASenha(OUTRA_SENHA));
    // Assert
    expect((await aparelho.verAPropriaConta()).status).toBe(200);
    for (const outro of outros) {
      expect((await outro.verAPropriaConta()).status).toBe(401);
    }
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(1);
  });
});

describe('CA-28 a troca vale para o login que já está em curso', () => {
  test('CA-28 um login com a senha antiga não deixa sessão aberta depois da troca', async () => {
    // Arrange: o login conferiu a senha antiga e ainda não criou a sessão.
    const cenario = await cenarioLimpo();
    const { aparelho, perfil, conta } = await usuarioComSenha(cenario);
    const intruso = cenario.aparelho();
    const parada = await cenario.segurarLoginAntesDaSessao();
    const login = intruso.entrarComSenha(perfil.email, SENHA);
    try {
      await parada.aguardarParar();
      // Act: a troca confirma nesse intervalo.
      esperarSucesso(await aparelho.definirOuTrocarASenha(OUTRA_SENHA));
    } finally {
      await parada.liberar();
    }
    // Assert: só a sessão de quem trocou continua.
    expect((await login).status).toBe(401);
    expect((await intruso.verAPropriaConta()).status).toBe(401);
    expect(await cenario.lerSessoes(conta.id)).toHaveLength(1);
    expect((await aparelho.verAPropriaConta()).status).toBe(200);
  });
});
