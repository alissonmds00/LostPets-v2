// O próprio harness: se algo aqui falhar, os outros testes não são confiáveis. Sem CA.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { ARQUIVO_DA_FOTO, endereco, sistemaLimpo, URL_SEM_DEMONSTRACAO } from './suporte/sistema.js';

const TITULO = 'Anúncio do harness';

/** Pede à API pelo proxy, como o web faz, e mede a espera. */
async function pedir(caminho: string) {
  const inicio = performance.now();
  const resposta = await fetch(new URL(caminho, endereco('proxy')));
  const texto = await resposta.text();
  return { status: resposta.status, texto, ms: performance.now() - inicio };
}

test.describe('modos do proxy', () => {
  test.afterEach(async () => {
    await sistemaLimpo();
  });

  test('normal: repassa a resposta da API sem espera', async () => {
    const sistema = await sistemaLimpo();
    await sistema.inserirAnuncio({ titulo: TITULO });

    const { status, texto, ms } = await pedir('/anuncios');

    expect(status).toBe(200);
    expect(texto).toContain(TITULO);
    expect(ms).toBeLessThan(1_400);
  });

  test('fora: nenhum pedido tem resposta, e o normal volta a responder', async () => {
    const sistema = await sistemaLimpo();
    await sistema.simularApi('fora');

    await expect(pedir('/anuncios')).rejects.toThrow('fetch failed');

    await sistema.simularApi('normal');
    expect((await pedir('/anuncios')).status).toBe(200);
  });

  test('sem-resposta: nada chega por 10 s', async () => {
    const sistema = await sistemaLimpo();
    await sistema.simularApi('sem-resposta');

    expect((await pedir('/anuncios')).ms).toBeGreaterThanOrEqual(9_900);
  });

  test('lenta: responde depois de 1,5 s', async () => {
    const sistema = await sistemaLimpo();
    await sistema.simularApi('lenta');

    const { status, ms } = await pedir('/anuncios');

    expect(status).toBe(200);
    expect(ms).toBeGreaterThanOrEqual(1_400);
    expect(ms).toBeLessThan(5_000);
  });

  test('falha-na-parte-seguinte: só o pedido com cursor falha', async () => {
    const sistema = await sistemaLimpo();
    await sistema.simularApi('falha-na-parte-seguinte');

    expect((await pedir('/anuncios?tipo=perdido')).status).toBe(200);
    await expect(pedir('/anuncios?tipo=perdido&cursor=abc')).rejects.toThrow('fetch failed');
  });

  test('as duas instâncias do web chegam à API pelo proxy', async ({ request, baseURL }) => {
    const sistema = await sistemaLimpo();
    await sistema.inserirAnuncio({ titulo: TITULO });

    for (const base of [baseURL!, URL_SEM_DEMONSTRACAO]) {
      await sistema.simularApi('normal');
      expect(await (await request.get(base)).text()).toContain(TITULO);
      await sistema.simularApi('fora');
      expect(await (await request.get(base)).text()).not.toContain(TITULO);
    }
  });
});

test('os logs do web trazem só o que saiu depois da última limpeza', async ({ request }) => {
  const sistema = await sistemaLimpo();
  // Com a API fora, o servidor do Next.js registra o erro.
  await sistema.simularApi('fora');
  await sistema.limparLogsDoWeb();
  expect(await sistema.lerLogsDoWeb()).toEqual([]);

  await request.get('/');
  await expect.poll(async () => (await sistema.lerLogsDoWeb()).length).toBeGreaterThan(0);

  await sistema.simularApi('normal');
  await sistema.limparLogsDoWeb();
  expect(await sistema.lerLogsDoWeb()).toEqual([]);
});

test('a URL da foto de um anúncio inserido responde com a imagem', async ({ page, request }) => {
  const sistema = await sistemaLimpo();
  await sistema.inserirAnuncio({ titulo: TITULO, fotos: 2 });

  await page.goto('/');
  const foto = page.getByRole('img', { name: new RegExp(TITULO) });
  const resposta = await request.get((await foto.getAttribute('src'))!);

  expect(resposta.status()).toBe(200);
  expect(resposta.headers()['content-type']).toBe('image/jpeg');
  expect(await resposta.body()).toEqual(await readFile(ARQUIVO_DA_FOTO));
});
