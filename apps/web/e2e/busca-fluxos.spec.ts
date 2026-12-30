// Os três fluxos críticos da busca por raio, com o sistema inteiro no ar. O nome do arquivo termina em
// `fluxos.spec.ts` para rodar também no projeto de desktop.
import { expect, test } from '@playwright/test';
import {
  ampliar,
  AQUI,
  campoDoCep,
  CARTOES,
  cartaz,
  contarPedidosDeLocalizacao,
  COOKIE_DO_PONTO,
  cookieDoPonto,
  escolherRaio,
  esperarCookieAproximado,
  falharALocalizacao,
  limpar,
  pertoDeMim,
  principal,
  raioDaUrl,
  TEXTO,
  trocar,
  verOBrasilTodo,
} from './suporte/busca.js';
import { sistemaLimpo, type Sistema } from './suporte/sistema.js';

const DISTANCIA = /A menos de 2 km|A cerca de [\d.]+ km|Local aproximado: centro de/;

/** A partir de `AQUI` arredondado: a 0, 7,7 e 22,1 km, e um no centro da cidade, a 6,4 km. O mais novo primeiro. */
async function gravarVizinhanca(sistema: Sistema) {
  const ha = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();
  await sistema.inserirAnuncio({ titulo: 'Thor na esquina', latitude: -12.97, longitude: -38.51, publicadoEm: ha(1) });
  await sistema.inserirAnuncio({ titulo: 'Mel no bairro vizinho', tipo: 'encontrado', latitude: -13.04, longitude: -38.51, publicadoEm: ha(2) });
  await sistema.inserirAnuncio({ titulo: 'Bidu pelo centro', latitude: -12.94, longitude: -38.46, origemDoPonto: 'cidade', publicadoEm: ha(3) });
  await sistema.inserirAnuncio({ titulo: 'Luna do outro lado', latitude: -13.17, longitude: -38.51, publicadoEm: ha(4) });
}

test(
  'CA-65 CA-66 CA-67 CA-70 CA-71 CA-73 perto de mim, ver as distâncias, trocar o raio e limpar',
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange: a permissão já concedida no navegador não faz a página pedir o local.
    const sistema = await sistemaLimpo();
    await gravarVizinhanca(sistema);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation(AQUI);
    const pedidos = await contarPedidosDeLocalizacao(page);
    const enviados: string[] = [];
    page.on('request', (pedido) => enviados.push(`${pedido.url()} ${JSON.stringify(pedido.headers())} ${pedido.postData() ?? ''}`));
    await sistema.limparLogsDoWeb();

    // CA-67: o Brasil todo, sem pedido e sem distâncias.
    await page.goto('/');
    await expect(page.locator(CARTOES)).toHaveCount(4);
    await expect(principal(page)).not.toContainText(DISTANCIA);
    expect(await pedidos()).toBe(0);

    // Act: um toque (a permissão é o segundo na pessoa de verdade).
    await pertoDeMim(page).click();

    // Assert: CA-67 e CA-71.
    await expect(principal(page)).toContainText('A até 10 km de você');
    await expect(page.locator(CARTOES)).toHaveCount(3);
    await expect(cartaz(page, 'Thor na esquina')).toContainText('A menos de 2 km');
    await expect(cartaz(page, 'Mel no bairro vizinho')).toContainText('A cerca de 8 km');
    await expect(cartaz(page, 'Bidu pelo centro')).toContainText('Local aproximado: centro de Salvador');
    expect(await pedidos()).toBe(1);

    // CA-70: só o raio na URL, o ponto em cookie de sessão, e o exato não sai do navegador.
    expect([...new URL(page.url()).searchParams]).toEqual([['raio', '10']]);
    await esperarCookieAproximado(context);
    expect(enviados.join('\n')).not.toMatch(/12\.9714|38\.5108/);

    // CA-65: trocar o tipo mantém o raio; trocar o raio mantém o tipo e volta ao começo.
    await page.getByRole('link', { name: 'Perdido', exact: true }).click();
    await expect(page.locator(CARTOES)).toHaveCount(2);
    expect(raioDaUrl(page)).toBe('10');
    const cursor = Buffer.from(`${new Date().toISOString()}_ffffffff-ffff-7fff-bfff-ffffffffffff`).toString('base64url');
    await page.goto(`/?tipo=perdido&raio=10&cursor=${cursor}`);
    await escolherRaio(page, 25).click();
    await expect(page.locator(CARTOES)).toHaveCount(3);
    const url = new URL(page.url());
    expect([url.searchParams.get('tipo'), raioDaUrl(page), url.searchParams.get('cursor')]).toEqual(['perdido', '25', null]);
    await expect(cartaz(page, 'Luna do outro lado')).toContainText('A cerca de 22 km');

    // CA-71: no detalhe, com o bairro e a cidade.
    await page.getByRole('link', { name: /Luna do outro lado/ }).click();
    await expect(principal(page)).toContainText('A cerca de 22 km');
    await page.goBack();

    // CA-73: "Limpar" apaga o ponto e mostra o Brasil todo, sem distâncias.
    await limpar(page).click();
    await expect.poll(() => raioDaUrl(page)).toBeNull();
    await expect(principal(page)).not.toContainText(DISTANCIA);
    await expect.poll(async () => (await cookieDoPonto(context))?.value ?? '').toBe('');
    // O voltar não reexibe a lista filtrada que o navegador guardou.
    await page.goBack();
    await expect(principal(page)).toContainText(TEXTO.convite);
    await expect(principal(page)).not.toContainText(DISTANCIA);
    await page.goForward();
    await expect.poll(() => raioDaUrl(page)).toBeNull();
    // CA-71: sem ponto de partida, o detalhe também não tem a linha.
    await page.getByRole('link', { name: /Thor na esquina/ }).click();
    await expect(principal(page)).toContainText('Salvador');
    await expect(principal(page)).not.toContainText(DISTANCIA);

    // CA-65: "Ver mais" continua a busca com que a lista foi aberta, mesmo que o ponto mude em outra aba.
    for (let i = 0; i < 21; i++) await sistema.inserirAnuncio({ titulo: `Filhote ${i}` });
    await page.goto('/');
    await pertoDeMim(page).click();
    // Antes do filtro a lista já tem 20: sem o resumo, os cookies seriam limpos antes de o ponto ser gravado.
    await expect(principal(page)).toContainText('A até 10 km de você');
    await expect(page.locator(CARTOES)).toHaveCount(20);
    await context.clearCookies();
    await page.getByRole('link', { name: 'Ver mais' }).click();
    await expect(page.locator(CARTOES)).toHaveCount(24);
    await expect(cartaz(page, 'Luna do outro lado')).toHaveCount(0);

    // CA-66: raio inválido na URL.
    await page.goto('/?raio=3');
    await expect(page.getByText('Não entendemos este endereço')).toBeVisible();

    // RNF-24.
    expect((await sistema.lerLogsDoWeb()).join('\n')).not.toMatch(/12\.97|38\.51|raio=/);
  },
);

test(
  'CA-68 CA-69 CA-70 CA-73 sem a localização, informar o CEP e ver a lista filtrada',
  async ({ page, context }) => {
    // Arrange: sem conceder a permissão, o navegador de teste a nega. Sem conta.
    const sistema = await sistemaLimpo();
    await gravarVizinhanca(sistema);
    await sistema.limparLogsDoWeb();

    // CA-73: um link com raio, sem ponto de partida.
    await page.goto('/?raio=10');
    await expect(page.locator(CARTOES)).toHaveCount(4);
    await expect(principal(page)).toContainText(TEXTO.convite);

    // Act e assert: CA-68, o motivo, o campo de CEP aberto e a lista na tela.
    await pertoDeMim(page).click();
    await expect(principal(page)).toContainText(TEXTO.bloqueada);
    await expect(campoDoCep(page)).toBeVisible();
    await expect(campoDoCep(page)).toHaveAttribute('inputmode', 'numeric');
    await expect(page.locator(CARTOES)).toHaveCount(4);

    // CA-69: os dois erros ao lado do campo. Com 8 números, a consulta começa sozinha.
    await campoDoCep(page).fill('4002');
    await campoDoCep(page).press('Enter');
    await expect(principal(page)).toContainText(TEXTO.cepInvalido);
    await campoDoCep(page).fill('99999999');
    await expect(principal(page)).toContainText(TEXTO.cepNaoEncontrado);
    await expect(pertoDeMim(page)).toBeVisible();
    await expect(page.locator(CARTOES)).toHaveCount(4);

    // CA-69: o CEP da tabela filtra em 10 km.
    await campoDoCep(page).fill('40020-000');
    await expect(principal(page)).toContainText('A até 10 km de Salvador–BA');
    await expect(page.locator(CARTOES)).toHaveCount(3);
    await expect(cartaz(page, 'Thor na esquina')).toContainText('A menos de 2 km');
    await expect(cartaz(page, 'Mel no bairro vizinho')).toContainText('A cerca de 8 km');

    // CA-70: o CEP não fica em URL, cookie nem log do web.
    expect(raioDaUrl(page)).toBe('10');
    expect(page.url()).not.toMatch(/40020|latitude|12\.97/);
    expect(JSON.stringify(await context.cookies())).not.toMatch(/40020/);
    await esperarCookieAproximado(context);
    expect((await sistema.lerLogsDoWeb()).join('\n')).not.toMatch(/40020-?000|12\.97|38\.51/);

    // CA-68: as outras falhas, ao trocar o ponto de partida; o anterior continua valendo.
    const falha = async (texto: string) => {
      await pertoDeMim(page).click();
      await expect(principal(page)).toContainText(texto);
      await expect(campoDoCep(page)).toBeVisible();
      await expect(principal(page)).toContainText('A até 10 km de Salvador–BA');
      await expect(page.locator(CARTOES)).toHaveCount(3);
    };
    await trocar(page).click();
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ ...AQUI, accuracy: 2_500 });
    await falha(TEXTO.imprecisa);
    await context.setGeolocation({ latitude: 38.72, longitude: -9.14, accuracy: 30 });
    await falha(TEXTO.foraDoBrasil);
    await falharALocalizacao(page, 2);
    await falha(TEXTO.indisponivel);
    await falharALocalizacao(page, 3);
    await falha(TEXTO.indisponivel);

    // Com o ponto obtido e sem a API para conferi-lo, o motivo é a conexão, e não o aparelho.
    await page.evaluate((coords) => {
      navigator.geolocation.getCurrentPosition = (sucesso) => sucesso({ coords } as GeolocationPosition);
    }, AQUI);
    await sistema.simularApi('fora');
    await pertoDeMim(page).click();
    await expect(principal(page)).toContainText(TEXTO.semConexao);
    await expect(campoDoCep(page)).toBeVisible();
    await expect(pertoDeMim(page)).toHaveText('Tentar de novo');
    await sistema.simularApi('normal');

    // A conferência presa entre o navegador e o web termina na mesma falha. Por último: a ação presa segura as outras.
    await page.reload();
    await page.clock.install();
    await page.route('**/*', (rota) => (rota.request().headers()['next-action'] ? undefined : rota.fallback()));
    await trocar(page).click();
    const conferencia = page.waitForRequest((pedido) => Boolean(pedido.headers()['next-action']));
    await pertoDeMim(page).click();
    await conferencia;
    await page.clock.fastForward(10_000);
    await expect(principal(page)).toContainText(TEXTO.semConexao);
    await expect(pertoDeMim(page)).toHaveText('Tentar de novo');
  },
);

test(
  'CA-72 CA-73 raio sem anúncios, ampliar e depois ver o Brasil todo',
  async ({ page, context, baseURL }) => {
    // Arrange: o único anúncio está em São Paulo, a mais de 1.000 km.
    const sistema = await sistemaLimpo();
    await sistema.inserirAnuncio({ titulo: 'Amora muito longe', latitude: -23.55, longitude: -46.63 });
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation(AQUI);
    await page.goto('/');

    // Act
    await pertoDeMim(page).click();

    // Assert: diz que não há, oferece o próximo raio e o Brasil todo, e não aumenta sozinho.
    await expect(principal(page)).toContainText(TEXTO.vazio);
    await expect(verOBrasilTodo(page)).toBeVisible();
    expect(raioDaUrl(page)).toBe('10');
    for (const km of [25, 50]) {
      await expect(ampliar(page)).toHaveText(`Procurar a até ${km} km`);
      await ampliar(page).click();
      await expect.poll(() => raioDaUrl(page)).toBe(String(km));
      await expect(principal(page)).toContainText(TEXTO.vazio);
    }
    // Em 50 km, só o Brasil todo.
    await expect(ampliar(page)).toHaveCount(0);
    await verOBrasilTodo(page).click();

    // Assert: sem filtro e com as distâncias, com separador de milhar.
    await expect(cartaz(page, 'Amora muito longe')).toContainText(/A cerca de 1\.\d{3} km/);
    expect(raioDaUrl(page)).toBeNull();

    // CA-73: cookie que não se entende, ou com o ponto em Lisboa, é o mesmo que nenhum.
    const emLisboa = (await cookieDoPonto(context))!.value.replace('-12.97', '38.72').replace('-38.51', '-9.14');
    expect(emLisboa).toMatch(/38\.72.*-9\.14/);
    for (const value of ['nao-se-entende', emLisboa]) {
      await context.clearCookies();
      await context.addCookies([{ name: COOKIE_DO_PONTO, value, url: baseURL! }]);
      await page.goto('/?raio=25');
      await expect(cartaz(page, 'Amora muito longe')).toBeVisible();
      await expect(principal(page)).toContainText(TEXTO.convite);
      await expect(principal(page)).not.toContainText(DISTANCIA);
    }

    // CA-73: informar o local mantém o raio do link.
    await pertoDeMim(page).click();
    await expect(principal(page)).toContainText('A até 25 km de você');
    expect(raioDaUrl(page)).toBe('25');
  },
);
