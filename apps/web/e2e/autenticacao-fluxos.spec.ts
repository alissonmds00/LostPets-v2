// Os quatro fluxos críticos da autenticação, com o sistema inteiro no ar. O nome do arquivo termina em
// `fluxos.spec.ts` para rodar também no projeto de desktop.
import { expect, test, type Page } from '@playwright/test';
import { SENHA, sistemaComContas } from './suporte/autenticacao.js';

// Onde a spec não dá o texto exato, os nomes acessíveis são os do protótipo.
const PEDIR_PARA_ENTRAR = 'Entre na sua conta para pedir o contato';
// O nome acessível do link continua com o destino: "abrir o Perfil" ou "Falta aceitar os termos".
const CONTA_DE_JOANA = /^Joana\b/;
const AINDA_NAO_DISPONIVEL = /ainda não (está )?dispon/i;

/** Link ou botão: a spec não define qual. */
function acao(escopo: Page | ReturnType<Page['getByRole']>, nome: string | RegExp) {
  const opcoes = typeof nome === 'string' ? { name: nome, exact: true } : { name: nome };
  return escopo.getByRole('link', opcoes).or(escopo.getByRole('button', opcoes));
}

const cabecalho = (page: Page) => page.getByRole('banner');
const principal = (page: Page) => page.getByRole('main');

async function entrarComSenha(page: Page, email: string) {
  await expect(acao(page, 'Entrar com o Google')).toBeVisible();
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(SENHA);
  await principal(page).getByRole('button', { name: 'Entrar com a senha', exact: true }).click();
}

test(
  'CA-26 CA-30 CA-34 CA-35 RNF-07 do anúncio, "Entrar" com e-mail e senha, e volta ao mesmo anúncio',
  async ({ page, context }) => {
    // Arrange
    const sistema = await sistemaComContas();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', senha: SENHA, aceitouTermos: true });
    const id = await sistema.inserirAnuncio({ titulo: 'Sumiu o Thor no Rio Vermelho' });
    await page.goto(`/anuncios/${id}`);
    await sistema.limparLogsDoWeb();

    // CA-34, visitante.
    await expect(acao(cabecalho(page), 'Entrar')).toBeVisible();
    await expect(principal(page)).toContainText(PEDIR_PARA_ENTRAR);

    // Act
    await acao(principal(page), 'Entrar').click();
    await entrarComSenha(page, conta.email);

    // Assert: o mesmo anúncio, já dentro.
    await expect(page).toHaveURL(new RegExp(`/anuncios/${id}$`));
    await expect(acao(cabecalho(page), CONTA_DE_JOANA)).toBeVisible();
    await expect(acao(cabecalho(page), 'Entrar')).toHaveCount(0);
    await expect(principal(page)).toContainText(AINDA_NAO_DISPONIVEL);
    await expect(principal(page)).not.toContainText(PEDIR_PARA_ENTRAR);
    await expect(acao(principal(page), /entrar|contato|whatsapp|ligar/i)).toHaveCount(0);

    // CA-35: o e-mail não vai no HTML de outras páginas, e nada sensível vai no log nem na URL.
    for (const caminho of ['/', `/anuncios/${id}`]) {
      expect(await (await page.request.get(caminho)).text()).not.toContain(conta.email);
    }
    // RNF-07: o cookie que chega ao navegador é o repassado pelo web, que a integração não vê.
    const cookies = await context.cookies();
    expect(cookies.length).toBeGreaterThan(0);
    for (const cookie of cookies) {
      expect(cookie.httpOnly, cookie.name).toBe(true);
      expect(cookie.sameSite, cookie.name).not.toBe('None');
    }
    const sessoes = cookies.map((cookie) => cookie.value);
    const logs = (await sistema.lerLogsDoWeb()).join('\n');
    for (const segredo of [conta.email, encodeURIComponent(conta.email), SENHA, ...sessoes]) {
      expect(logs).not.toContain(segredo);
      expect(page.url()).not.toContain(segredo);
    }
  },
);

test(
  'CA-23 CA-24 primeiro acesso, aceite dos termos e volta à origem',
  async ({ page, context }) => {
    // Arrange: entrou, mas não respondeu aos termos.
    const sistema = await sistemaComContas();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', aceitouTermos: false });
    await sistema.entrarPeloBanco(context, conta.id);
    const id = await sistema.inserirAnuncio({ titulo: 'Sumiu o Thor no Rio Vermelho' });
    await page.goto(`/anuncios/${id}`);
    // A consulta pública continua.
    await expect(page.getByRole('heading', { name: 'Sumiu o Thor no Rio Vermelho' })).toBeVisible();

    // Act: o nome no cabeçalho leva aos termos.
    await acao(cabecalho(page), CONTA_DE_JOANA).click();

    // Assert: um só aceite, com a declaração de idade, a recusa e o texto completo.
    await expect(principal(page)).toContainText(/18 anos/);
    await expect(acao(principal(page), 'Não aceito')).toBeVisible();
    await expect(principal(page).getByRole('link', { name: /termos|texto completo/i })).toBeVisible();
    await acao(principal(page), /^(li e )?aceito/i).click();

    await expect(page).toHaveURL(new RegExp(`/anuncios/${id}$`));
    // Aceito, o nome passa a levar ao Perfil.
    await acao(cabecalho(page), CONTA_DE_JOANA).click();
    await expect(principal(page)).toContainText(conta.email);
  },
);

test(
  'CA-24 passando pelo texto completo, o aceite ainda volta à origem',
  async ({ page, context }) => {
    // Arrange
    const sistema = await sistemaComContas();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', aceitouTermos: false });
    await sistema.entrarPeloBanco(context, conta.id);
    const id = await sistema.inserirAnuncio({ titulo: 'Sumiu o Thor no Rio Vermelho' });
    await page.goto(`/anuncios/${id}`);
    await acao(cabecalho(page), CONTA_DE_JOANA).click();

    // Act: abre o texto e volta aos termos pelo nome no cabeçalho.
    await principal(page).getByRole('link', { name: 'Ler o texto completo' }).click();
    await expect(page.getByRole('heading', { name: 'Termos do Lost Pets' })).toBeVisible();
    await acao(cabecalho(page), CONTA_DE_JOANA).click();
    await acao(principal(page), /^(li e )?aceito/i).click();

    // Assert
    await expect(page).toHaveURL(new RegExp(`/anuncios/${id}$`));
  },
);

test(
  'CA-26 CA-30 CA-31 CA-35 definir senha, sair e ser levado a Entrar ao abrir o Perfil',
  async ({ page, context }) => {
    // Arrange: sessão do Google feita agora, sem senha.
    const sistema = await sistemaComContas();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', aceitouTermos: true });
    await sistema.entrarPeloBanco(context, conta.id);
    await page.goto('/');
    await acao(cabecalho(page), CONTA_DE_JOANA).click();
    await expect(principal(page)).toContainText(conta.email);
    const perfil = page.url();
    await sistema.limparLogsDoWeb();

    // Act: define a senha e sai.
    await acao(principal(page), 'Definir senha').first().click();
    await page.getByLabel(/^(nova senha|senha nova|senha)$/i).fill(SENHA);
    await principal(page).getByRole('button', { name: /definir|salvar/i }).click();
    await expect(acao(principal(page), 'Trocar senha').first()).toBeVisible();
    await acao(principal(page), 'Sair').click();
    // "Sair" leva a Entrar, com a confirmação.
    await expect(principal(page)).toContainText('Você saiu deste aparelho');
    await expect(acao(page, 'Entrar com o Google')).toBeVisible();
    await expect(acao(cabecalho(page), 'Entrar')).toBeVisible();

    // Assert: o Perfil pede para entrar, sem mostrar o e-mail.
    await page.goto(perfil);
    await expect(acao(page, 'Entrar com o Google')).toBeVisible();
    await expect(page.getByText(conta.email)).toHaveCount(0);

    // CA-30: entrando com a senha nova, volta ao Perfil.
    await entrarComSenha(page, conta.email);
    await expect(page).toHaveURL(perfil);
    await expect(principal(page)).toContainText(conta.email);

    const logs = (await sistema.lerLogsDoWeb()).join('\n');
    for (const segredo of [conta.email, encodeURIComponent(conta.email), SENHA]) {
      expect(logs).not.toContain(segredo);
      expect(perfil).not.toContain(segredo);
    }
  },
);

test(
  'CA-21 a volta do Google com erro mostra o motivo e "Tentar de novo"',
  async ({ page, context }) => {
    // Arrange
    const sistema = await sistemaComContas();
    await page.goto('/');
    await acao(cabecalho(page), 'Entrar').click();
    await expect(acao(page, 'Entrar com o Google')).toBeVisible();

    // Act
    await sistema.cancelarNoGoogle(page);

    // Assert
    await expect(principal(page)).toContainText(/cancel/i);
    await expect(acao(principal(page), 'Tentar de novo')).toBeVisible();
    await expect(acao(cabecalho(page), 'Entrar')).toBeVisible();
    // Nenhuma sessão: os cookies do vai e volta não abrem o Perfil.
    await page.goto('/');
    await expect(acao(cabecalho(page), 'Entrar')).toBeVisible();
    expect((await context.cookies()).filter((cookie) => /session|sessao/i.test(cookie.name))).toHaveLength(0);
  },
);
