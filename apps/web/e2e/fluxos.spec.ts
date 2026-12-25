// Os três fluxos críticos da spec, com o sistema inteiro no ar.
import { expect, test } from '@playwright/test';
import {
  CONTATO_SENTINELA,
  diaHa,
  sistemaLimpo,
  TRECHOS_PROIBIDOS,
} from './suporte/sistema.js';

// Os nomes acessíveis abaixo são suposições onde a spec não dá o texto exato.
const CARTOES = 'main a[href^="/anuncios/"]';

test(
  'CA-07 CA-09 CA-34 lista até o detalhe e volta, sem contato no HTML',
  async ({ page, request }) => {
    // Arrange
    const sistema = await sistemaLimpo();
    const id = await sistema.inserirAnuncio({
      tipo: 'perdido',
      titulo: 'Sumiu o Thor no Rio Vermelho',
      nome: 'Thor',
      sexo: 'macho',
      cor: 'Caramelo',
      bairro: 'Rio Vermelho',
      cidade: 'Salvador',
      dataDoOcorrido: diaHa(3),
      fotos: 3,
      contato: CONTATO_SENTINELA,
    });
    await page.goto('/');

    // Act: abre o detalhe pela lista.
    await page.getByRole('link', { name: /Sumiu o Thor/ }).click();

    // Assert: dados do anúncio.
    await expect(page).toHaveURL(new RegExp(`/anuncios/${id}$`));
    await expect(page.getByRole('heading', { name: 'Sumiu o Thor no Rio Vermelho' })).toBeVisible();
    await expect(page).toHaveTitle('Sumiu o Thor no Rio Vermelho | Lost Pets');
    for (const texto of ['Perdido', 'Thor', 'Macho', 'Caramelo', 'Rio Vermelho', 'Salvador']) {
      await expect(page.getByRole('main')).toContainText(texto);
    }

    // Galeria no ritmo do visitante.
    await expect(page.getByText('1 de 3')).toBeVisible();
    await page.getByRole('button', { name: 'Próxima' }).click();
    await expect(page.getByText('2 de 3')).toBeVisible();
    await page.getByRole('button', { name: 'Anterior' }).press('Enter');
    await expect(page.getByText('1 de 3')).toBeVisible();

    // CA-34: o visitante é convidado a entrar, e o contato não tem botão.
    await expect(page.getByRole('main')).toContainText(/entr\w+ na (sua )?conta/i);
    await expect(page.getByRole('main')).toContainText('Entre na sua conta para pedir o contato');
    await expect(page.getByRole('main').getByRole('link', { name: 'Entrar', exact: true })).toBeVisible();
    for (const papel of ['button', 'link'] as const) {
      await expect(page.getByRole(papel, { name: /contato|whatsapp|ligar/i })).toHaveCount(0);
    }

    // CA-09: HTML servido (inclui os dados enviados ao navegador) e DOM atual.
    const htmls = [
      await (await request.get('/')).text(),
      await (await request.get(`/anuncios/${id}`)).text(),
      await page.content(),
    ];
    for (const html of htmls) {
      for (const trecho of TRECHOS_PROIBIDOS) {
        expect(html).not.toContain(trecho);
      }
    }

    // Volta à lista.
    await page.goBack();
    await expect(page.locator(CARTOES)).toHaveCount(1);
  },
);

test(
  'CA-02 CA-05 filtro por Doação e "Ver mais", sem repetir e mantendo o filtro ao recarregar',
  async ({ page }) => {
    // Arrange: 25 Doação e 3 de outros tipos.
    const sistema = await sistemaLimpo();
    for (let i = 0; i < 25; i++) {
      await sistema.inserirAnuncio({ tipo: 'doacao', titulo: `Filhote para adoção ${i}` });
    }
    for (const tipo of ['perdido', 'encontrado', 'perdido'] as const) {
      await sistema.inserirAnuncio({ tipo });
    }
    await page.goto('/');

    // Act: filtra.
    await page.getByRole('link', { name: 'Doação', exact: true }).click();

    // Assert: filtro na URL e indicado.
    await expect(page).toHaveURL(/[?&]tipo=doacao/);
    await expect(page.getByRole('link', { name: 'Doação', exact: true })).toHaveAttribute('aria-current', /.+/);
    const cartoes = page.locator(CARTOES);
    await expect(cartoes).toHaveCount(20);

    // "Ver mais" também é um link para a parte seguinte, com o filtro.
    const verMais = page.getByRole('link', { name: 'Ver mais' });
    await expect(verMais).toHaveAttribute('href', /tipo=doacao/);
    await expect(verMais).toHaveAttribute('href', /cursor=/);
    await verMais.click();

    await expect(cartoes).toHaveCount(25);
    const destinos = await cartoes.evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(new Set(destinos).size).toBe(25);
    // O link é só o título; a palavra do tipo está no cartaz em volta dele.
    const cartazes = page.getByRole('main').getByRole('article');
    await expect(cartazes.filter({ hasText: 'Doação' })).toHaveCount(25);
    await expect(verMais).toHaveCount(0);

    // Recarrega: o filtro continua.
    await page.reload();
    await expect(page).toHaveURL(/[?&]tipo=doacao/);
    await expect(cartoes.first()).toBeVisible();
    await expect(cartazes.filter({ hasNotText: 'Doação' })).toHaveCount(0);
  },
);

test(
  'CA-08 link de anúncio não Ativo, inexistente ou malformado mostra indisponível com saída',
  async ({ page }) => {
    // Arrange
    const sistema = await sistemaLimpo();
    const encerrado = await sistema.inserirAnuncio({ estado: 'encerrado' });
    await sistema.inserirAnuncio({ titulo: 'Anúncio que continua no ar' });

    for (const id of [encerrado, '01900000-0000-7000-8000-000000000000', 'abc']) {
      // Act
      const resposta = await page.goto(`/anuncios/${id}`);

      // Assert: a página também responde 404 (ver o plano sobre streaming do Next.js).
      expect(resposta?.status()).toBe(404);
      await expect(page.getByText('Este anúncio não está disponível')).toBeVisible();
      await expect(page).toHaveTitle('Este anúncio não está disponível | Lost Pets');
    }

    await page.getByRole('main').getByRole('link', { name: /anúncios|lista|início/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: /Anúncio que continua no ar/ })).toBeVisible();
  },
);
