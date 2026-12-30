// Harness da busca por raio no navegador. A spec deixa os nomes para os tickets: o que é SUPOSTO fica só
// aqui, para o ticket ajustar em um ponto. Os textos são os do protótipo aprovado.
import { expect, type BrowserContext, type Page } from '@playwright/test';

export const PARAMETRO_DO_RAIO = 'raio';
export const COOKIE_DO_PONTO = 'ponto_de_partida';

export const TEXTO = {
  convite: 'Falta dizer onde você está',
  bloqueada: 'A localização está bloqueada',
  indisponivel: 'O aparelho não informou a localização',
  imprecisa: 'A localização veio imprecisa demais',
  foraDoBrasil: 'Este ponto fica fora do Brasil',
  semConexao: 'Não conseguimos conferir o local',
  cepInvalido: 'O CEP tem 8 números',
  cepNaoEncontrado: 'Não encontramos este CEP',
  vazio: 'Não há anúncios',
};

// Coordenada fictícia em Salvador, com casas suficientes para reconhecer o original.
export const AQUI = { latitude: -12.9714217, longitude: -38.5108391, accuracy: 30 };

/** O que aparece na lista, sem contar o cabeçalho. */
export const principal = (page: Page) => page.getByRole('main');
export const cartaz = (page: Page, titulo: string) => principal(page).getByRole('article').filter({ hasText: titulo });
export const CARTOES = 'main a[href^="/anuncios/"]';

/** Link ou botão: a spec não diz qual. */
export function controle(page: Page, nome: string | RegExp) {
  const opcoes = typeof nome === 'string' ? { name: nome, exact: true } : { name: nome };
  return page.getByRole('link', opcoes).or(page.getByRole('button', opcoes));
}

/** Depois de uma falha, o mesmo botão passa a "Tentar de novo". */
export const pertoDeMim = (page: Page) => controle(page, /^(Perto de mim|Tentar de novo)$/);
export const escolherRaio = (page: Page, km: number) => controle(page, `${km} km`);
export const ampliar = (page: Page) => controle(page, /^Procurar a até \d+ km$/);
export const verOBrasilTodo = (page: Page) => controle(page, 'Ver o Brasil todo');
export const limpar = (page: Page) => controle(page, 'Limpar');
export const trocar = (page: Page) => controle(page, 'Trocar');
export const campoDoCep = (page: Page) => page.getByLabel(/^CEP/);

export const raioDaUrl = (page: Page) => new URL(page.url()).searchParams.get(PARAMETRO_DO_RAIO);

export async function cookieDoPonto(contexto: BrowserContext) {
  return (await contexto.cookies()).find(({ name }) => name === COOKIE_DO_PONTO);
}

/** CA-70: cookie de sessão, na grade de cerca de 1 km. */
export async function esperarCookieAproximado(contexto: BrowserContext) {
  const cookie = await cookieDoPonto(contexto);
  expect(cookie?.expires).toBe(-1);
  const valor = decodeURIComponent(cookie!.value);
  expect(valor).toContain('-12.97');
  expect(valor).toContain('-38.51');
  expect(valor).not.toMatch(/12\.9714|38\.5108/);
}

/** Conta os pedidos de permissão e segue para o navegador de verdade (CA-67). Devolve quem lê a contagem. */
export async function contarPedidosDeLocalizacao(page: Page) {
  await page.addInitScript(() => {
    const pedir = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
    navigator.geolocation.getCurrentPosition = (...args) => {
      document.documentElement.dataset.pedidos = String(Number(document.documentElement.dataset.pedidos ?? 0) + 1);
      pedir(...args);
    };
  });
  return () => page.evaluate(() => Number(document.documentElement.dataset.pedidos ?? 0));
}

/** Indisponível (2) e demorada (3), que o navegador de teste não produz. Vale até a próxima carga da página. */
export function falharALocalizacao(page: Page, codigo: 2 | 3) {
  return page.evaluate((code) => {
    navigator.geolocation.getCurrentPosition = (_sucesso, erro) =>
      erro?.({ code, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 });
  }, codigo);
}
