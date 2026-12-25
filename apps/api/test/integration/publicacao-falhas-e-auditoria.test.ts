// Falha de dependência (CA-45) e registro de auditoria (CA-49).
// Para ativar um teste, complete o que ele usa em `suporte/publicacao.ts` e apague a linha
// `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { usuarioComAceite } from '../suporte/identidade.js';
import {
  ACAO_DO_ANUNCIO,
  anunciosDe,
  cenarioDePublicacao,
  edicaoDe,
  esperarNadaGravado,
  fotoValida,
  novoEnvio,
  publicar,
  type CenarioDePublicacao,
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

describe('CA-45 na falha, nada muda', () => {
  test.for(FALHAS)('CA-45 publicar com $nome responde 503; depois, o mesmo envio publica', async (falha, { skip }) => {
    skip('pendente: CA-45');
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
    await esperarNadaGravado(cenario);
    await publicar(aparelho, envio);
    expect(await cenario.lerAnuncios()).toHaveLength(1);
    expect(await cenario.listarArquivos()).toHaveLength(3);
  });

  test.for(FALHAS)('CA-45 editar com $nome responde 503, com o anúncio e as fotos intactos', async (falha, { skip }) => {
    skip('pendente: CA-45');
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
  });

  test('CA-45 consultar a permissão com o banco fora do ar responde 503', async ({ skip }) => {
    skip('pendente: CA-45');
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
  test('CA-49 cada uma grava um registro com a conta e o identificador do anúncio', async ({ skip }) => {
    skip('pendente: CA-49');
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

  test('CA-49 CA-41 um envio repetido não gera outro registro', async ({ skip }) => {
    skip('pendente: CA-49');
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

  test('CA-49 o que é recusado não registra publicação nem edição', async ({ skip }) => {
    skip('pendente: CA-49');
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
