// CA-19 no servidor web. Os logs da API são cobertos pelos testes de integração.
import { CAMPO_DO_CODIGO_NO_LOG, FOTO_NOVA, PARTE_DAS_FOTOS, PARTE_DOS_DADOS } from '@lost-pets/contracts';
import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { sistemaComContas } from './suporte/autenticacao.js';
import {
  ARQUIVO_DA_FOTO,
  CONTATO_SENTINELA,
  diaHa,
  sistemaLimpo,
  TRECHOS_PROIBIDOS,
  type ModoDaApi,
} from './suporte/sistema.js';

/** Só as linhas de log estruturado; o servidor também escreve texto solto. */
function registros(linhas: string[]): Record<string, unknown>[] {
  return linhas
    .filter((linha) => linha.trimStart().startsWith('{'))
    .map((linha) => JSON.parse(linha) as Record<string, unknown>);
}

const CASOS: { nome: string; caminho: (id: string) => string; status?: number; modo?: ModoDaApi }[] = [
  { nome: 'lista', caminho: () => '/', status: 200 },
  { nome: 'lista filtrada', caminho: () => '/?tipo=doacao', status: 200 },
  { nome: 'detalhe', caminho: (id) => `/anuncios/${id}`, status: 200 },
  { nome: 'anúncio indisponível', caminho: () => '/anuncios/abc', status: 404 },
  // O Next.js não decodifica este caminho: é o mesmo 404 (CA-08).
  { nome: 'endereço que não se decodifica', caminho: () => '/anuncios/%E0%A4%A', status: 404 },
  // A spec não define o status das páginas de erro abaixo.
  { nome: 'endereço inválido', caminho: () => '/?tipo=passaro' },
  { nome: 'lista com a API fora', caminho: () => '/', modo: 'fora' },
  { nome: 'detalhe com a API fora', caminho: (id) => `/anuncios/${id}`, modo: 'fora' },
];

for (const caso of CASOS) {
  test(
    `CA-19 log do web para ${caso.nome} tem o código da requisição e nenhum contato ou coordenada`,
    async ({ request }) => {
      // Arrange
      const sistema = await sistemaLimpo();
      const id = await sistema.inserirAnuncio({ contato: CONTATO_SENTINELA });
      await sistema.simularApi(caso.modo ?? 'normal');
      await sistema.limparLogsDoWeb();
      const caminho = caso.caminho(id);

      // Act
      const resposta = await request.get(caminho);
      if (caso.status) {
        expect(resposta.status()).toBe(caso.status);
      }

      // Assert: espera o log sair, porque é escrito por outro processo.
      await expect
        .poll(async () =>
          registros(await sistema.lerLogsDoWeb()).some(
            (registro) =>
              Boolean(registro[CAMPO_DO_CODIGO_NO_LOG]) && JSON.stringify(registro).includes(caminho.split('?')[0]!),
          ),
        )
        .toBe(true);
      const bruto = (await sistema.lerLogsDoWeb()).join('\n');
      for (const trecho of TRECHOS_PROIBIDOS) {
        expect(bruto).not.toContain(trecho);
      }
    },
  );
}

test('CA-42 CA-46 o log do web das rotas de envio tem método, caminho e código, e nada do corpo', async ({
  context,
  baseURL,
}) => {
  // Arrange
  const sistema = await sistemaComContas();
  const conta = await sistema.gravarConta({ aceitouTermos: true });
  await sistema.entrarPeloBanco(context, conta.id);
  const textos = {
    titulo: 'Sumiu a Zulmira Sentinela',
    descricao: 'Descrição sentinela que não pode ir para o log.',
    pontoDeReferencia: 'Perto da barraca sentinela',
  };
  const dados = {
    ...textos,
    especie: 'cachorro',
    bairro: 'Rio Vermelho',
    cidade: 'Salvador',
    uf: 'BA',
    dataDoOcorrido: diaHa(0),
    contato: CONTATO_SENTINELA,
    localizacao: { origem: 'aparelho', latitude: -12.9714217, longitude: -38.5108391, margemEmMetros: 30 },
  };
  const chave = randomUUID();
  const foto = { name: 'arquivo-sentinela.jpg', mimeType: 'image/jpeg', buffer: await readFile(ARQUIVO_DA_FOTO) };
  const enviar = (metodo: 'POST' | 'PUT', caminho: string, campos: object) =>
    context.request.fetch(caminho, {
      method: metodo,
      headers: { origin: new URL(baseURL!).origin },
      multipart: { [PARTE_DOS_DADOS]: JSON.stringify(campos), [PARTE_DAS_FOTOS]: foto },
    });
  const publicacao = { ...dados, chave, tipo: 'perdido' };
  const edicao = { ...dados, fotos: [FOTO_NOVA] };
  await sistema.limparLogsDoWeb();

  // Act: sucesso, recusa e falha, ao publicar e ao editar.
  const publicado = await enviar('POST', '/publicar/envio', publicacao);
  const { id } = (await publicado.json()) as { id: string };
  const rotaDaEdicao = `/anuncios/${id}/editar/envio`;
  const respostas = [
    publicado,
    await enviar('PUT', rotaDaEdicao, edicao),
    await enviar('POST', '/publicar/envio', { ...publicacao, chave: randomUUID(), bairro: '' }),
    await enviar('PUT', rotaDaEdicao, { ...edicao, bairro: '' }),
  ];
  await sistema.simularApi('fora');
  respostas.push(await enviar('POST', '/publicar/envio', publicacao), await enviar('PUT', rotaDaEdicao, edicao));
  await sistema.simularApi('normal');

  // Assert: a conexão cortada não diz se a API gravou, por isso o 504.
  expect(respostas.map((resposta) => resposta.status())).toEqual([201, 200, 400, 400, 504, 504]);
  const esperados = [
    'POST /publicar/envio',
    `PUT ${rotaDaEdicao}`,
    'POST /publicar/envio',
    `PUT ${rotaDaEdicao}`,
    'POST /publicar/envio',
    `PUT ${rotaDaEdicao}`,
  ];
  const doEnvio = async () =>
    registros(await sistema.lerLogsDoWeb()).filter((registro) => String(registro.caminho).endsWith('/envio'));
  await expect.poll(async () => (await doEnvio()).map(({ metodo, caminho }) => `${metodo} ${caminho}`)).toEqual(esperados);
  for (const registro of await doEnvio()) {
    expect(Object.keys(registro)).toEqual([CAMPO_DO_CODIGO_NO_LOG, 'metodo', 'caminho']);
  }
  const bruto = (await sistema.lerLogsDoWeb()).join('\n');
  for (const trecho of [
    ...TRECHOS_PROIBIDOS,
    '12.9714',
    '38.5108',
    ...Object.values(textos),
    'arquivo-sentinela',
    chave,
  ]) {
    expect(bruto).not.toContain(trecho);
  }
});
