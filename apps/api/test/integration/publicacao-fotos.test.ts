// Fotos (CA-44): quantidade, formato, tamanho, ordem, recriação em JPEG e o que o conteúdo decide.
// Para ativar um teste, complete o que ele usa em `suporte/publicacao.ts` e apague a linha
// `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  anunciosDe,
  cenarioDePublicacao,
  edicaoDe,
  esperarCamposRecusados,
  esperarNadaGravado,
  fotoValida,
  imagem,
  inspecionarImagem,
  MAXIMO_DA_FOTO,
  novoEnvio,
  publicar,
  type Arquivo,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';

async function publicarFotos(cenario: CenarioDePublicacao, fotos: Arquivo[]) {
  const { aparelho } = await usuarioComAceite(cenario);
  const id = await publicar(aparelho, await novoEnvio({}, { fotos }));
  const gravadas = await cenario.lerFotos(id);
  return {
    gravadas,
    imagens: await Promise.all(
      gravadas.map(async ({ chave }) => inspecionarImagem(await cenario.baixarArquivo(chave))),
    ),
  };
}

async function enviar(aparelho: Aparelho, fotos: Arquivo[]) {
  return anunciosDe(aparelho).publicar(await novoEnvio({}, { fotos }));
}

describe('CA-44 de 1 a 5 imagens, na ordem escolhida e sem metadados', () => {
  test.for([1, 5])('CA-44 aceita %i foto(s)', async (quantas, { skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const fotos = await Promise.all(Array.from({ length: quantas }, fotoValida));
    // Act
    const { gravadas } = await publicarFotos(cenario, fotos);
    // Assert
    expect(gravadas.map((foto) => foto.ordem)).toEqual(Array.from({ length: quantas }, (_, i) => i + 1));
    expect(await cenario.listarArquivos()).toHaveLength(quantas);
  });

  test.for([0, 6])('CA-44 recusa %i foto(s), sem gravar', async (quantas, { skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await enviar(aparelho, await Promise.all(Array.from({ length: quantas }, fotoValida)));
    // Assert
    esperarCamposRecusados(resposta, 'fotos');
    await esperarNadaGravado(cenario);
  });

  test.for(['jpeg', 'png', 'webp'] as const)('CA-44 %s é gravado em JPEG', async (formato, { skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const { imagens } = await publicarFotos(cenario, [await imagem({ formato })]);
    // Assert
    expect(imagens).toMatchObject([{ formato: 'jpeg' }]);
  });

  test('CA-44 as fotos ficam na ordem escolhida', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange: a largura identifica cada uma.
    const cenario = await cenarioDePublicacao();
    const larguras = [300, 100, 500, 200, 400];
    const fotos = await Promise.all(larguras.map((largura) => imagem({ largura, altura: 100 })));
    // Act
    const { imagens } = await publicarFotos(cenario, fotos);
    // Assert
    expect(imagens.map((foto) => foto.largura)).toEqual(larguras);
  });

  test.for([
    { caso: 'deitada', de: [3000, 2000], para: [1200, 800] },
    { caso: 'em pé', de: [1000, 3000], para: [400, 1200] },
    { caso: 'menor que o limite não é ampliada', de: [800, 600], para: [800, 600] },
  ])('CA-44 foto $caso fica com até 1200 px no maior lado', async ({ de, para }, { skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const { imagens } = await publicarFotos(cenario, [await imagem({ largura: de[0], altura: de[1] })]);
    // Assert
    expect([imagens[0]!.largura, imagens[0]!.altura]).toEqual(para);
  });

  test('CA-44 foto com GPS é gravada sem metadados', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const { imagens } = await publicarFotos(cenario, [await imagem({ comGps: true })]);
    // Assert
    expect(imagens[0]!.temMetadados).toBe(false);
  });

  test('CA-44 foto girada pelo metadado é gravada na posição correta', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange: 400 x 200 com orientação 6 é uma foto em pé.
    const cenario = await cenarioDePublicacao();
    // Act
    const { imagens } = await publicarFotos(cenario, [await imagem({ largura: 400, altura: 200, orientacao: 6 })]);
    // Assert
    expect(imagens[0]).toMatchObject({ largura: 200, altura: 400, temMetadados: false });
  });

  test('CA-44 aceita uma foto de exatamente 3 MB', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await enviar(aparelho, [await imagem({ tamanhoEmBytes: MAXIMO_DA_FOTO })]);
    // Assert
    esperarSucesso(resposta);
  });

  test('CA-44 cinco fotos de 3 MB cabem em um só envio', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange: acima dos 10 MB que o proxy do Next cortaria.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const foto = await imagem({ tamanhoEmBytes: MAXIMO_DA_FOTO });
    // Act
    const resposta = await enviar(aparelho, Array.from({ length: 5 }, () => foto));
    // Assert
    esperarSucesso(resposta);
  });

  test('CA-44 recusa uma foto acima de 3 MB, sem gravar', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await enviar(aparelho, [await imagem({ tamanhoEmBytes: MAXIMO_DA_FOTO + 1 })]);
    // Assert: 413 é só para o envio inteiro.
    expect(resposta.status).toBe(400);
    expect(resposta.json<CorpoDeRecusa>().codigo).not.toBe('requisicao_invalida');
    await esperarNadaGravado(cenario);
  });

  const texto = (nome: string): Arquivo => ({
    nome,
    tipoDeclarado: 'image/jpeg',
    bytes: new TextEncoder().encode('isto não é uma imagem'),
  });

  test.for([
    { caso: 'texto com extensão de imagem', arquivo: async () => texto('foto.jpg') },
    { caso: 'arquivo vazio', arquivo: async () => ({ ...texto('foto.jpg'), bytes: new Uint8Array() }) },
    {
      caso: 'imagem truncada',
      arquivo: async () => {
        const inteira = await fotoValida();
        return { ...inteira, bytes: inteira.bytes.slice(0, Math.floor(inteira.bytes.length / 2)) };
      },
    },
    {
      caso: 'GIF renomeado para .jpg',
      arquivo: async () => ({ ...(await imagem({ formato: 'gif' })), nome: 'foto.jpg', tipoDeclarado: 'image/jpeg' }),
    },
    { caso: 'imagem acima de 50 megapixels', arquivo: () => imagem({ formato: 'png', largura: 10_001, altura: 5_000 }) },
  ])('CA-44 recusa $caso, sem gravar e sem derrubar a API', async ({ arquivo }, { skip }) => {
    skip('pendente: CA-44');
    // Arrange: a primeira foto é boa, e nada dela pode sobrar.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await enviar(aparelho, [await fotoValida(), await arquivo()]);
    // Assert: o código é o de foto recusada, diferente do de validação.
    expect(resposta.status).toBe(400);
    expect(resposta.json<CorpoDeRecusa>().codigo).not.toBe('requisicao_invalida');
    await esperarNadaGravado(cenario);
    expect((await cenario.get('/anuncios')).status).toBe(200);
  });

  test('CA-44 o conteúdo decide, e não o nome nem o tipo declarado', async ({ skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const png = await imagem({ formato: 'png' });
    // Act
    const { imagens } = await publicarFotos(cenario, [{ ...png, nome: 'planilha.txt', tipoDeclarado: 'text/plain' }]);
    // Assert
    expect(imagens).toMatchObject([{ formato: 'jpeg' }]);
  });

  test.for([
    { caso: 'sem nenhuma foto', fotos: async (_atuais: string[]) => [] },
    {
      caso: 'com seis fotos',
      fotos: async (atuais: string[]) => [...atuais, ...(await Promise.all(Array.from({ length: 5 }, fotoValida)))],
    },
    { caso: 'com um arquivo que não é imagem', fotos: async (atuais: string[]) => [...atuais, texto('foto.jpg')] },
  ])('CA-44 CA-47 editar $caso é recusado, sem efeito', async ({ fotos }, { skip }) => {
    skip('pendente: CA-44');
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id);
    const antes = await cenario.despejarAnuncios();
    const arquivos = await cenario.listarArquivos();
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, {
      ...edicao,
      fotos: await fotos(edicao.fotos as string[]),
    });
    // Assert
    expect(resposta.status).toBe(400);
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await cenario.listarArquivos()).toEqual(arquivos);
  });
});
