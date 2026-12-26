// Limite de publicações (CA-40) e chave do envio (CA-41).
import { describe, expect, test } from 'vitest';
import { diaEmSaoPaulo, ESTADOS_NAO_ATIVOS } from '../suporte/ambiente.js';
import { DIA, esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  anunciosDe,
  cenarioDePublicacao,
  instanteHa,
  novoEnvio,
  publicadoHaDias,
  publicar,
  somarDias,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
  type Permissao,
} from '../suporte/publicacao.js';

async function comAnuncios(cenario: CenarioDePublicacao, quantos: number, haDias = 1) {
  const usuario = await usuarioComAceite(cenario);
  for (let i = 0; i < quantos; i++) {
    await cenario.inserirAnuncioDe(usuario.conta.id, publicadoHaDias(haDias));
  }
  return usuario;
}

async function permissao(aparelho: Aparelho): Promise<Permissao> {
  const resposta = await anunciosDe(aparelho).consultarPermissao();
  expect(resposta.status).toBe(200);
  return resposta.json<Permissao>();
}

describe('CA-40 cada conta publica até 5 anúncios em 30 dias corridos', () => {
  test('CA-40 o 5º é aceito e o 6º é recusado, sem gravar, com a data da próxima vaga', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await comAnuncios(cenario, 3);
    const maisAntigo = instanteHa(10);
    const dono = (await cenario.lerAnuncios())[0]!.conta_id!;
    await cenario.inserirAnuncioDe(dono, { publicadoEm: maisAntigo, dataDoOcorrido: diaEmSaoPaulo(new Date(maisAntigo)) });
    await publicar(aparelho);
    const antes = await cenario.contarGravados();
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert: a vaga abre 30 dias depois do mais antigo.
    expect(resposta.status).toBe(409);
    const vaga = new Date(resposta.json<CorpoDeRecusa>().proximaVaga!);
    expect(diaEmSaoPaulo(vaga)).toBe(somarDias(diaEmSaoPaulo(new Date(maisAntigo)), 30));
    expect(await cenario.contarGravados()).toEqual(antes);
  });

  test('CA-40 a consulta de permissão diz se pode publicar e, se não, quando', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await comAnuncios(cenario, 4);
    // Act
    const comVaga = await permissao(aparelho);
    await publicar(aparelho);
    const semVaga = await permissao(aparelho);
    // Assert
    expect(comVaga).toEqual({ podePublicar: true });
    expect(semVaga.podePublicar).toBe(false);
    expect(Date.parse(semVaga.proximaVaga!)).toBeGreaterThan(Date.now());
  });

  // RNF-13: a tela escreve o limite e o período que recebe, sem número fixo.
  test('CA-40 a consulta e a recusa dizem o limite e o período em vigor', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao({ limiteDeAnuncios: 1, periodoEmDias: 7 });
    const { aparelho } = await usuarioComAceite(cenario);
    await publicar(aparelho);
    // Act
    const consulta = await permissao(aparelho);
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert
    expect(consulta.limite).toEqual({ anuncios: 1, dias: 7 });
    expect(resposta.status).toBe(409);
    expect(resposta.json<CorpoDeRecusa>().limite).toEqual({ anuncios: 1, dias: 7 });
  });

  test('CA-40 anúncios fora do ar também contam', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    for (const estado of [...ESTADOS_NAO_ATIVOS, 'ativo' as const]) {
      await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1, { estado }));
    }
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert
    expect(resposta.status).toBe(409);
  });

  test.for([
    { dias: 29, status: 'ainda conta', aceita: false },
    { dias: 31, status: 'não conta mais', aceita: true },
  ])('CA-40 publicação de $dias dias atrás $status', async ({ dias, aceita }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await comAnuncios(cenario, 4);
    await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(dias));
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert
    if (aceita) esperarSucesso(resposta);
    else expect(resposta.status).toBe(409);
  });

  test('CA-40 envios simultâneos com uma só vaga: um é aceito', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await comAnuncios(cenario, 4);
    const envios = await Promise.all(Array.from({ length: 6 }, () => novoEnvio()));
    // Act
    const respostas = await Promise.all(envios.map((envio) => anunciosDe(aparelho).publicar(envio)));
    // Assert: nenhum arquivo dos recusados fica no armazenamento.
    const status = respostas.map((resposta) => resposta.status);
    expect(status.filter((s) => s >= 200 && s < 300)).toHaveLength(1);
    expect(status.filter((s) => s === 409)).toHaveLength(5);
    expect(await cenario.lerAnuncios()).toHaveLength(5);
    expect(await cenario.listarArquivos()).toHaveLength(1);
  });

  test('CA-40 o limite vale para administradores', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await comAnuncios(cenario, 5);
    await cenario.concederPapelDeAdministrador(conta.id);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert
    expect(resposta.status).toBe(409);
  });

  test('CA-40 com o limite reduzido, a vaga depende do anúncio que precisa sair, e não do mais antigo', async () => {
    // Arrange: quatro anúncios publicados quando o limite era maior.
    const cenario = await cenarioDePublicacao({ limiteDeAnuncios: 2 });
    const { aparelho, conta } = await usuarioComAceite(cenario);
    for (const dias of [20, 3, 10, 5]) await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(dias));
    const [penultimo] = (await cenario.lerAnuncios())
      .map(({ publicado_em }) => Date.parse(publicado_em))
      .sort((a, b) => b - a)
      .slice(1);
    // Act
    const { podePublicar, proximaVaga } = await permissao(aparelho);
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert: só com a saída do segundo mais novo resta menos que o limite.
    expect(podePublicar).toBe(false);
    expect(Date.parse(proximaVaga!)).toBe(penultimo! + 30 * DIA);
    expect(resposta.status).toBe(409);
    expect(resposta.json<CorpoDeRecusa>().proximaVaga).toBe(proximaVaga);
  });

  test('CA-40 o limite é por conta', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    await comAnuncios(cenario, 5);
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio());
    // Assert
    esperarSucesso(resposta);
  });
});

describe('CA-41 repetir um envio aceito devolve o mesmo anúncio', () => {
  test('CA-41 a mesma chave em sequência não cria outro anúncio nem guarda outra foto', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio();
    const id = await publicar(aparelho, envio);
    // Act
    const repetido = await publicar(aparelho, envio);
    // Assert
    expect(repetido).toBe(id);
    expect(await cenario.lerAnuncios()).toHaveLength(1);
    expect(await cenario.listarArquivos()).toHaveLength(1);
  });

  test.for([
    { caso: 'com vagas sobrando', jaPublicados: 0 },
    { caso: 'na última vaga', jaPublicados: 4 },
  ])('CA-41 a mesma chave ao mesmo tempo, $caso, cria um só', async ({ jaPublicados }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await comAnuncios(cenario, jaPublicados);
    const envio = await novoEnvio();
    // Act
    const ids = await Promise.all(Array.from({ length: 5 }, () => publicar(aparelho, envio)));
    // Assert
    expect(new Set(ids).size).toBe(1);
    expect(await cenario.lerAnuncios()).toHaveLength(jaPublicados + 1);
    expect(await cenario.listarArquivos()).toHaveLength(1);
  });

  test('CA-41 a repetição responde o anúncio mesmo com o limite já atingido', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await comAnuncios(cenario, 4);
    const envio = await novoEnvio();
    const id = await publicar(aparelho, envio);
    // Act
    const repetido = await publicar(aparelho, envio);
    // Assert
    expect(repetido).toBe(id);
  });

  test('CA-41 a mesma chave com dados diferentes não altera o que foi publicado', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio();
    const id = await publicar(aparelho, envio);
    const antes = await cenario.despejarAnuncios();
    // Act
    const repetido = await publicar(aparelho, await novoEnvio({ titulo: 'Outro título' }, { chave: envio.chave }));
    // Assert
    expect(repetido).toBe(id);
    expect(await cenario.despejarAnuncios()).toBe(antes);
  });

  test('CA-41 só a repetição diz que o anúncio já tinha sido publicado', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio();
    // Act
    const primeira = await anunciosDe(aparelho).publicar(envio);
    const repetida = await anunciosDe(aparelho).publicar(envio);
    // Assert
    const { id } = primeira.json<{ id: string }>();
    expect(primeira.json()).toEqual({ id });
    expect(repetida.json()).toEqual({ id, jaPublicado: true });
  });

  test('CA-41 a mesma chave em outra conta é um envio independente', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const primeira = await usuarioComAceite(cenario);
    const segunda = await usuarioComAceite(cenario);
    const envio = await novoEnvio();
    const id = await publicar(primeira.aparelho, envio);
    // Act
    const outro = await publicar(segunda.aparelho, envio);
    // Assert
    expect(outro).not.toBe(id);
    expect(await cenario.lerAnuncios()).toHaveLength(2);
  });

  test('CA-41 um envio recusado não gasta a chave: corrigido, ele publica', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio({ titulo: 'ab' });
    expect((await anunciosDe(aparelho).publicar(envio)).status).toBe(400);
    // Act
    await publicar(aparelho, await novoEnvio({}, { chave: envio.chave }));
    // Assert
    expect(await cenario.lerAnuncios()).toHaveLength(1);
  });
});
