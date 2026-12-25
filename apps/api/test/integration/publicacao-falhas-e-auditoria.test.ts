// Falha de dependência (CA-45) e registro de auditoria (CA-49).
// Para ativar um teste, complete o que ele usa em `suporte/publicacao.ts` e apague a linha
// `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import type { Resposta } from '../suporte/ambiente.js';
import { usuarioComAceite } from '../suporte/identidade.js';
import {
  ACAO_DO_ANUNCIO,
  anunciosDe,
  cenarioDePublicacao,
  edicaoDe,
  esperarNadaGravado,
  fotoValida,
  novoEnvio,
  proprioAnuncio,
  publicar,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';

/** Cada falha devolve a função que a desfaz. */
const FALHAS = [
  {
    nome: 'o armazenamento fora do ar',
    provocar: async (c: CenarioDePublicacao) => {
      await c.derrubarArmazenamento();
      return () => c.restaurarArmazenamento();
    },
  },
  {
    nome: 'o armazenamento sem responder',
    provocar: async (c: CenarioDePublicacao) => {
      await c.silenciarArmazenamento();
      return () => c.restaurarArmazenamento();
    },
  },
  {
    nome: 'o armazenamento falhando na terceira foto',
    provocar: async (c: CenarioDePublicacao) => {
      await c.falharArmazenamentoDepoisDe(2);
      return () => c.restaurarArmazenamento();
    },
  },
  {
    nome: 'o banco fora do ar',
    provocar: async (c: CenarioDePublicacao) => {
      await c.derrubarBanco();
      return () => c.restaurarBanco();
    },
  },
  {
    nome: 'o banco sem responder',
    provocar: async (c: CenarioDePublicacao) => {
      await c.silenciarBanco();
      return () => c.restaurarBanco();
    },
  },
  // As fotos já foram gravadas quando a transação falha: precisam ser apagadas.
  { nome: 'a auditoria falhando', provocar: (c: CenarioDePublicacao) => c.impedirAuditoria() },
];

async function tresFotos() {
  return [await fotoValida(), await fotoValida(), await fotoValida()];
}

/** Do que `novoEnvio` manda, do ponto e do SQL que os levaria. */
const CONTEUDO = ['Sumiu o Thor', 'Título corrigido', 'coleira', 'Rio Vermelho', 'Joana', '900000001', '12.97', '38.51', 'insert into'];

function esperarLogSemConteudo(cenario: CenarioDePublicacao) {
  const log = cenario.lerLogs().join('\n');
  expect(log).toContain('Serviço indisponível');
  for (const trecho of CONTEUDO) expect(log).not.toContain(trecho);
}

describe('CA-45 na falha, nada muda', () => {
  test.for(FALHAS)('CA-45 publicar com $nome responde 503; depois, o mesmo envio publica', async (falha) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio({}, { fotos: await tresFotos() });
    const desfazer = await falha.provocar(cenario);
    // Act
    let status: number;
    try {
      status = (await anunciosDe(aparelho).publicar(envio)).status;
    } finally {
      await desfazer();
    }
    // Assert
    expect(status).toBe(503);
    esperarLogSemConteudo(cenario);
    await esperarNadaGravado(cenario);
    await publicar(aparelho, envio);
    expect(await cenario.lerAnuncios()).toHaveLength(1);
    expect(await cenario.listarArquivos()).toHaveLength(3);
  });

  test('CA-45 o banco caindo no meio da transação responde 503, sem sobra e com a API no ar', async () => {
    // Arrange: a tabela bloqueada segura a transação aberta.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const liberar = await cenario.bloquearGravacaoDeAnuncios();
    // Act
    let status: number;
    try {
      const resposta = anunciosDe(aparelho).publicar(await novoEnvio());
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
      await cenario.derrubarBanco();
      status = (await resposta).status;
    } finally {
      await cenario.restaurarBanco();
      await liberar();
    }
    // Assert
    expect(status).toBe(503);
    await esperarNadaGravado(cenario);
    await publicar(aparelho);
  });

  test('CA-45 CA-41 com a confirmação do banco perdida, a resposta não nega a publicação, e repetir devolve o mesmo anúncio', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio();
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Resposta;
    try {
      resposta = await anunciosDe(aparelho).publicar(envio);
    } finally {
      await cenario.restaurarBanco();
    }
    const repetido = await publicar(aparelho, envio);
    // Assert: aqui, o banco confirmou. O código distingue da falha em que nada foi gravado.
    expect(resposta.status).toBe(503);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('sem_confirmacao');
    esperarLogSemConteudo(cenario);
    const anuncios = await cenario.lerAnuncios();
    expect(anuncios.map(({ id }) => id)).toEqual([repetido]);
    const [anuncio] = anuncios;
    const fotos = await cenario.lerFotos(anuncio!.id);
    expect(fotos).toHaveLength(1);
    expect(await cenario.listarArquivos()).toEqual(fotos.map(({ chave }) => chave));
  });

  test('CA-45 sem conseguir apagar a foto, responde pela falha original, e a foto fica sem anúncio', async () => {
    // Arrange: a transação falha com o armazenamento já fora do ar.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const liberar = await cenario.bloquearGravacaoDeAnuncios();
    // Act
    let status: number;
    try {
      const resposta = anunciosDe(aparelho).publicar(await novoEnvio());
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
      await cenario.derrubarArmazenamento();
      status = (await resposta).status;
    } finally {
      await cenario.restaurarArmazenamento();
      await liberar();
    }
    // Assert: 57014 é a consulta cancelada pelo prazo do banco.
    expect(status).toBe(503);
    expect(cenario.lerLogs().join('\n')).toContain('Serviço indisponível (57014)');
    esperarLogSemConteudo(cenario);
    expect(await cenario.contarGravados()).toEqual({ anuncios: 0, contatos: 0, fotos: 0, arquivos: 1 });
  });

  test.for(FALHAS)('CA-45 editar com $nome responde 503, com o anúncio e as fotos intactos; depois, salva', async (falha) => {
    // Arrange: a edição remove a foto atual e manda três novas.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id, { titulo: 'Título corrigido' });
    edicao.fotos = await tresFotos();
    const antes = await cenario.despejarAnuncios();
    const arquivos = await cenario.listarArquivos();
    const desfazer = await falha.provocar(cenario);
    // Act
    let status: number;
    try {
      status = (await anunciosDe(aparelho).editar(id, edicao)).status;
    } finally {
      await desfazer();
    }
    // Assert: a foto que sairia continua lá, e as novas não ficam.
    expect(status).toBe(503);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await cenario.listarArquivos()).toEqual(arquivos);
    esperarLogSemConteudo(cenario);
    expect((await anunciosDe(aparelho).editar(id, edicao)).status).toBe(200);
    expect((await proprioAnuncio(aparelho, id)).titulo).toBe('Título corrigido');
    expect(await cenario.listarArquivos()).toHaveLength(3);
  });

  test('CA-45 sem conseguir apagar a foto removida, a edição confirmada não vira erro', async () => {
    // Arrange: o armazenamento cai com a foto nova já gravada e a transação à espera da linha.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id);
    edicao.fotos = [await fotoValida()];
    const liberar = await cenario.bloquearGravacaoDeAnuncios();
    // Act
    let status: number;
    try {
      const resposta = anunciosDe(aparelho).editar(id, edicao);
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
      await cenario.derrubarArmazenamento();
      await liberar();
      status = (await resposta).status;
    } finally {
      await cenario.restaurarArmazenamento();
    }
    // Assert: a removida fica no armazenamento, sem anúncio.
    expect(status).toBe(200);
    expect(await cenario.lerFotos(id)).toHaveLength(1);
    expect(await cenario.listarArquivos()).toHaveLength(2);
    expect(cenario.lerLogs().join('\n')).toContain('Fotos soltas no armazenamento: até 1');
  });

  test('CA-45 consultar a permissão com o banco fora do ar responde 503', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    await cenario.derrubarBanco();
    // Act
    let status: number;
    try {
      status = (await anunciosDe(aparelho).consultarPermissao()).status;
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert
    expect(status).toBe(503);
  });
});

async function registrosDeAnuncio(cenario: CenarioDePublicacao) {
  const acoes: string[] = Object.values(ACAO_DO_ANUNCIO);
  return (await cenario.lerRegistros()).filter((registro) => acoes.includes(registro.acao));
}

describe('CA-49 publicação e edição são auditadas, sem o conteúdo', () => {
  test('CA-49 a publicação grava um registro só com os identificadores', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    // Act
    const id = await publicar(aparelho);
    // Assert: a linha inteira, para nenhuma coluna a mais passar despercebida.
    const registros = await registrosDeAnuncio(cenario);
    expect(registros.map(({ linha }) => linha)).toEqual([
      {
        id: expect.any(String),
        conta_id: conta.id,
        anuncio_id: id,
        acao: ACAO_DO_ANUNCIO.publicado,
        momento: expect.any(String),
        resultado: 'sucesso',
        codigo_da_requisicao: expect.any(String),
      },
    ]);
  });

  test('CA-49 cada uma grava um registro com a conta e o identificador do anúncio', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    // Act
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id, { titulo: 'Título sentinela editado' });
    expect((await anunciosDe(aparelho).editar(id, edicao)).status).toBeLessThan(300);
    // Assert: `anuncio_id` é o nome suposto da coluna.
    const registros = await registrosDeAnuncio(cenario);
    expect(registros).toMatchObject([
      { acao: ACAO_DO_ANUNCIO.publicado, contaId: conta.id, resultado: 'sucesso', linha: { anuncio_id: id } },
      { acao: ACAO_DO_ANUNCIO.editado, contaId: conta.id, resultado: 'sucesso', linha: { anuncio_id: id } },
    ]);
    // Sem o momento, que pode conter por acaso os dígitos de uma coordenada.
    const gravado = JSON.stringify(registros.map(({ linha }) => ({ ...linha, momento: undefined })));
    for (const conteudo of ['Sumiu o Thor', 'sentinela', 'coleira', 'Rio Vermelho', 'Joana', '900000001', '12.97']) {
      expect(gravado).not.toContain(conteudo);
    }
  });

  test('CA-49 CA-41 um envio repetido não gera outro registro', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const envio = await novoEnvio();
    // Act
    await Promise.all([publicar(aparelho, envio), publicar(aparelho, envio)]);
    await publicar(aparelho, envio);
    // Assert
    expect(await registrosDeAnuncio(cenario)).toHaveLength(1);
  });

  test('CA-49 o que é recusado não registra publicação nem edição', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const dono = await usuarioComAceite(cenario);
    const id = await publicar(dono.aparelho);
    const outro = await usuarioComAceite(cenario);
    // Act
    const invalida = await anunciosDe(dono.aparelho).publicar(await novoEnvio({ titulo: 'ab' }));
    const alheia = await anunciosDe(outro.aparelho).editar(id, await novoEnvio());
    // Assert
    expect([invalida.status, alheia.status]).toEqual([400, 403]);
    expect(await registrosDeAnuncio(cenario)).toHaveLength(1);
  });
});
