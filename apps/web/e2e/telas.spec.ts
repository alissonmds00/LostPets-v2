// O que só existe na tela (spec, "Decisões de teste"). Não são fluxos críticos novos.
import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import { expect, test, type Page } from '@playwright/test';
import {
  dataPorExtenso,
  diaHa,
  sistemaLimpo,
  URL_SEM_DEMONSTRACAO,
  type Sistema,
} from './suporte/sistema.js';

const CARTOES = 'main a[href^="/anuncios/"]';
const FAIXA = 'Demonstração: os anúncios são exemplos.';
const FALHA = 'Não foi possível carregar os anúncios agora';
const DATA_POR_EXTENSO =
  /\d{1,2}º? de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i;

async function inserirVarios(sistema: Sistema, quantos: number) {
  for (let i = 0; i < quantos; i++) {
    await sistema.inserirAnuncio({ titulo: `Anúncio ${i}` });
  }
}

test.describe('"Ver mais"', () => {
  test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('CA-02 "Ver mais" funciona como link para a parte seguinte', async ({ page }) => {
      const sistema = await sistemaLimpo();
      await inserirVarios(sistema, 25);
      await page.goto('/');

      await page.getByRole('link', { name: 'Ver mais' }).click();

      await expect(page).toHaveURL(/cursor=/);
      await expect(page.locator(CARTOES)).toHaveCount(5);
    });
  });

  test(
    'CA-02 CA-05 enquanto carrega, mantém os anúncios e impede o toque duplo',
    async ({ page }) => {
      // Arrange: API lenta só depois da primeira tela.
      const sistema = await sistemaLimpo();
      await inserirVarios(sistema, 25);
      await page.goto('/');
      await sistema.simularApi('lenta');

      // Act
      const verMais = page.getByRole('link', { name: /Ver mais|Carregando/ });
      await verMais.dblclick();

      // Assert: andamento indicado, lista visível, sem duplicar.
      await expect(verMais).toHaveText('Carregando…');
      await expect(verMais).toHaveAttribute('aria-disabled', 'true');
      await expect(page.locator(CARTOES)).toHaveCount(20);
      await expect(page.locator(CARTOES)).toHaveCount(25);
      const destinos = await page.locator(CARTOES).evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(new Set(destinos).size).toBe(25);

      // Trocar de filtro: os anúncios ficam na tela até os novos chegarem.
      const perdido = page.getByRole('link', { name: 'Perdido', exact: true });
      await perdido.dblclick();
      await expect(page.locator('[aria-busy="true"]')).toBeVisible();
      await expect(perdido).toHaveAttribute('aria-current', 'true');
      await expect(page.locator(CARTOES)).toHaveCount(25);
      await expect(page).toHaveURL(/[?&]tipo=perdido/);
      await expect(page.locator(CARTOES)).toHaveCount(20);
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
    },
  );
});

test.describe('lista vazia e endereço inválido', () => {
  test(
    'CA-04 vazio com filtro diz que não há daquele tipo e oferece "Ver todos os anúncios"',
    async ({ page }) => {
      const sistema = await sistemaLimpo();
      await sistema.inserirAnuncio({ tipo: 'perdido', titulo: 'Único anúncio' });

      await page.goto('/?tipo=doacao');
      await expect(page.getByRole('main')).toContainText(/doação/i);
      await expect(page.locator(CARTOES)).toHaveCount(0);
      await page.getByRole('link', { name: 'Ver todos os anúncios' }).click();

      await expect(page.getByRole('link', { name: /Único anúncio/ })).toBeVisible();
    },
  );

  test('CA-04 vazio sem filtro diz que ainda não há anúncios', async ({ page }) => {
    await sistemaLimpo();

    await page.goto('/');

    await expect(page.getByRole('main')).toContainText(/ainda não há anúncios/i);
    await expect(page.getByRole('link', { name: 'Ver todos os anúncios' })).toHaveCount(0);
  });

  test('CA-04 cursor sem itens restantes não diz que não há anúncios e volta aos mais recentes', async ({ page }) => {
    // Arrange: o cursor da primeira parte, e depois só um anúncio mais novo que ele.
    const sistema = await sistemaLimpo();
    for (let i = 0; i < 21; i++) await sistema.inserirAnuncio({ tipo: 'doacao' });
    await page.goto('/?tipo=doacao');
    const parteSeguinte = await page.getByRole('link', { name: 'Ver mais' }).getAttribute('href');
    await sistema.limpar();
    await sistema.inserirAnuncio({ tipo: 'doacao', titulo: 'Chegou depois' });

    // Act
    await page.goto(parteSeguinte!);

    // Assert
    await expect(page.getByRole('main')).toContainText('Não há anúncios de Doação mais antigos');
    await expect(page.locator(CARTOES)).toHaveCount(0);
    await page.getByRole('link', { name: 'Voltar aos anúncios mais recentes' }).click();
    await expect(page).toHaveURL(/\/\?tipo=doacao$/);
    await expect(page.getByRole('link', { name: 'Chegou depois' })).toBeVisible();
  });

  for (const consulta of ['tipo=passaro', 'cursor=ilegivel']) {
    test(
      `CA-06 endereço inválido (${consulta}) mostra "Não entendemos este endereço" com saída`,
      async ({ page }) => {
        const sistema = await sistemaLimpo();
        await sistema.inserirAnuncio({ titulo: 'Único anúncio' });

        await page.goto(`/?${consulta}`);
        await expect(page.getByText('Não entendemos este endereço')).toBeVisible();
        await page.getByRole('link', { name: 'Ver todos os anúncios' }).click();

        await expect(page.getByRole('link', { name: /Único anúncio/ })).toBeVisible();
      },
    );
  }
});

test(
  'CA-37 título e bairro compridos e sem espaços não alargam a lista no celular',
  async ({ page }) => {
    const sistema = await sistemaLimpo();
    const semEspaco = 'Palavracompridademaissemespacoalgumparaquebrarlinha';
    await sistema.inserirAnuncio({ titulo: semEspaco, bairro: semEspaco });

    await page.goto('/');
    await expect(page.locator(CARTOES)).toHaveCount(1);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  },
);

test.describe('detalhe', () => {
  test(
    'CA-07 com uma foto não há controles de galeria, e campo não informado não aparece',
    async ({ page }) => {
      const sistema = await sistemaLimpo();
      const id = await sistema.inserirAnuncio({ tipo: 'doacao', fotos: 1 });

      await page.goto(`/anuncios/${id}`);

      await expect(page.getByRole('main').getByRole('img').first()).toBeVisible();
      await expect(page.getByRole('button', { name: /Anterior|Próxima/ })).toHaveCount(0);
      await expect(page.getByText('1 de 1')).toHaveCount(0);
      // Rótulos de opcionais e da data do ocorrido não sobram vazios.
      await expect(page.getByRole('main')).not.toContainText(
        /Nome|Sexo|Macho|Fêmea|Porte|Cor\b|Ponto de referência|Data do ocorrido|undefined|null/,
      );
    },
  );

  test(
    'CA-07 CA-08 ao tocar em um anúncio, a própria lista indica o andamento',
    async ({ page }) => {
      const sistema = await sistemaLimpo();
      await sistema.inserirAnuncio({ titulo: 'Anúncio lento' });
      await page.goto('/');
      await sistema.simularApi('lenta');

      await page.getByRole('link', { name: /Anúncio lento/ }).click();

      // O indicador aparece no próprio cartaz, em uma região que o leitor de tela anuncia.
      const andamento = page.getByRole('status').filter({ hasText: 'Abrindo o anúncio…' });
      await expect(page.getByRole('article').filter({ has: andamento })).toBeVisible();
      await expect(page.locator(CARTOES).first()).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Anúncio lento' })).toBeVisible();

      // Voltar à lista não deixa o cartaz preso em "Abrindo".
      await expect(page).toHaveURL(/\/anuncios\//);
      await page.goBack();
      await expect(page.getByRole('link', { name: 'Anúncio lento', exact: true })).toBeVisible();
      await expect(page.getByText('Abrindo o anúncio…')).toHaveCount(0);
    },
  );

  test(
    'CA-08 a página indisponível responde 404 mesmo com a API lenta',
    async ({ request }) => {
      const sistema = await sistemaLimpo();
      const encerrado = await sistema.inserirAnuncio({ estado: 'encerrado' });
      await sistema.simularApi('lenta');

      // Se uma tela de carregamento fosse transmitida antes, o status já seria 200.
      for (const id of [encerrado, 'abc']) {
        const resposta = await request.get(`/anuncios/${id}`);
        expect(resposta.status()).toBe(404);
      }
    },
  );
});

test.describe('link compartilhado', () => {
  for (const agente of ['WhatsApp/2.23.20.0', 'facebookexternalhit/1.1']) {
    test(
      `CA-11 robô de prévia (${agente}) encontra título e foto principal no Open Graph`,
      async ({ page, request }) => {
        const sistema = await sistemaLimpo();
        const id = await sistema.inserirAnuncio({ titulo: 'Procuro o dono desta cadela', fotos: 2 });

        // Act: o HTML cru, como o robô lê, sem executar JavaScript.
        const resposta = await request.get(`/anuncios/${id}`, { headers: { 'user-agent': agente } });
        const html = await resposta.text();
        const cabeca = html.slice(0, html.indexOf('</head>'));
        await page.setContent(`<html>${cabeca}</head><body></body></html>`);

        // Assert
        expect(resposta.status()).toBe(200);
        await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
          'content',
          /Procuro o dono desta cadela/,
        );
        const imagem = await page.locator('meta[property="og:image"]').first().getAttribute('content');
        expect(imagem).toMatch(/^https?:\/\//);
        // É a primeira sem cobertura, que aqui é a principal (CA-98), e ela responde.
        const { fotos } = (await (await request.get(`http://localhost:3001/anuncios/${id}`)).json()) as DetalheDoAnuncio;
        expect(imagem).toBe(fotos.find(({ coberta }) => !coberta)!.url);
        expect((await request.get(imagem!)).ok()).toBe(true);
      },
    );
  }
});

test.describe('faixa de demonstração', () => {
  const paginas = (id: string) => [
    '/',
    '/?tipo=doacao',
    '/?tipo=passaro',
    `/anuncios/${id}`,
    '/anuncios/abc',
    '/rota-que-nao-existe',
  ];

  async function verificar(page: Page, base: string, id: string, esperadas: number) {
    for (const caminho of paginas(id)) {
      await page.goto(new URL(caminho, base).toString());
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByText(FAIXA)).toHaveCount(esperadas);
    }
  }

  test(
    'CA-12 com a variável ligada, a faixa aparece em todas as páginas',
    async ({ page, baseURL }) => {
      const sistema = await sistemaLimpo();
      const id = await sistema.inserirAnuncio();

      await verificar(page, baseURL!, id, 1);
      // Inclusive na página de falha.
      await sistema.simularApi('fora');
      await page.goto('/');
      await expect(page.getByText(FAIXA)).toBeVisible();
    },
  );

  test('CA-12 rota inexistente responde 404 em pt-BR, com saída para a lista', async ({ page }) => {
    await sistemaLimpo();

    const resposta = await page.goto('/rota-que-nao-existe');

    expect(resposta?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
    await page.getByRole('link', { name: 'Ver todos os anúncios' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test(
    'CA-12 com a variável desligada, a faixa não aparece',
    async ({ page }) => {
      const sistema = await sistemaLimpo();
      const id = await sistema.inserirAnuncio();

      await verificar(page, URL_SEM_DEMONSTRACAO, id, 0);
    },
  );
});

test.describe('falhas', () => {
  for (const modo of ['fora', 'sem-resposta'] as const) {
    for (const tela of ['lista', 'detalhe'] as const) {
      test(
        `CA-14 API ${modo}: ${tela} mostra a falha e "Tentar de novo" recupera`,
        async ({ page }) => {
          const sistema = await sistemaLimpo();
          const id = await sistema.inserirAnuncio({ titulo: 'Volta depois da falha' });
          await sistema.simularApi(modo);

          const inicio = Date.now();
          await page.goto(tela === 'lista' ? '/' : `/anuncios/${id}`, { waitUntil: 'commit' });
          await expect(page.getByText(FALHA)).toBeVisible({ timeout: 8_000 });
          // Sem resposta: a tela desiste perto dos 5 s, nem antes nem muito depois.
          if (modo === 'sem-resposta') {
            expect(Date.now() - inicio).toBeGreaterThanOrEqual(4_900);
            expect(Date.now() - inicio).toBeLessThan(8_000);
          }

          await sistema.simularApi('normal');
          // Botão ou link: a spec não define.
          const tentar = page.getByRole('button', { name: 'Tentar de novo' });
          await tentar.or(page.getByRole('link', { name: 'Tentar de novo' })).click();
          await expect(page.getByText('Volta depois da falha').first()).toBeVisible();
        },
      );
    }
  }

  test(
    'CA-14 se só "Ver mais" falhar, os anúncios já carregados permanecem',
    async ({ page }) => {
      const sistema = await sistemaLimpo();
      await inserirVarios(sistema, 25);
      await page.goto('/');
      await sistema.simularApi('falha-na-parte-seguinte');

      await page.getByRole('link', { name: 'Ver mais' }).click();

      await expect(page.getByText(FALHA)).toBeVisible();
      await expect(page.locator(CARTOES)).toHaveCount(20);
      await sistema.simularApi('normal');
      const tentar = page.getByRole('button', { name: 'Tentar de novo' });
      await tentar.or(page.getByRole('link', { name: 'Tentar de novo' })).click();
      await expect(page.locator(CARTOES)).toHaveCount(25);
    },
  );
});

test.describe('tempo decorrido', () => {
  for (const [dias, texto] of [
    [0, 'hoje'],
    [1, 'há 1 dia'],
    [12, 'há 12 dias'],
  ] as const) {
    test(
      `CA-16 há ${dias} dia(s): a lista mostra "${texto}" e o detalhe mostra também a data`,
      async ({ page }) => {
        const sistema = await sistemaLimpo();
        const dia = diaHa(dias);
        const id = await sistema.inserirAnuncio({ tipo: 'perdido', dataDoOcorrido: dia });

        await page.goto('/');
        await expect(page.getByRole('main').getByRole('article')).toContainText(texto);
        await expect(page.getByRole('main').getByRole('article')).not.toContainText(DATA_POR_EXTENSO);

        await page.goto(`/anuncios/${id}`);
        await expect(page.getByRole('main')).toContainText(`${texto} (${dataPorExtenso(dia)})`);
      },
    );
  }

  test(
    'CA-16 em Doação a conta e a data usam a publicação',
    async ({ page }) => {
      const sistema = await sistemaLimpo();
      // Meio-dia em São Paulo, cinco dias atrás.
      const dia = diaHa(5);
      const id = await sistema.inserirAnuncio({ tipo: 'doacao', publicadoEm: `${dia}T15:00:00Z` });

      await page.goto('/');
      await expect(page.getByRole('main').getByRole('article')).toContainText('há 5 dias');
      await expect(page.getByRole('main').getByRole('article')).not.toContainText(DATA_POR_EXTENSO);

      await page.goto(`/anuncios/${id}`);
      await expect(page.getByRole('main')).toContainText(`há 5 dias (${dataPorExtenso(dia)})`);
    },
  );
});

test.describe('foto que falha', () => {
  for (const tela of ['lista', 'detalhe'] as const) {
    test(
      `CA-17 foto que não carrega (${tela}) vira espaço neutro com a espécie`,
      async ({ page }) => {
        const sistema = await sistemaLimpo();
        const id = await sistema.inserirAnuncio({ especie: 'gato', titulo: 'Gato sem foto' });
        // Vale para a URL direta do bucket e para o otimizador de imagens.
        await page.route('**/*', (rota) =>
          rota.request().resourceType() === 'image' ? rota.abort() : rota.fallback(),
        );

        await page.goto(tela === 'lista' ? '/' : `/anuncios/${id}`);

        // O cartaz é o artigo inteiro; o link dele só contém o título.
        const area = tela === 'lista' ? page.getByRole('article').first() : page.getByRole('main');
        const neutro = area.getByRole('img', { name: /gato/i }).or(area.getByText('Gato', { exact: true }));
        await expect(neutro.first()).toBeVisible();
        // Um <img> quebrado também tem nome acessível: o espaço neutro é o que toma o lugar dele.
        await expect(area.getByText('A foto não carregou')).toBeVisible();
        await expect(area.locator('img')).toHaveCount(0);
        // O resto do anúncio continua utilizável.
        await expect(page.getByText('Gato sem foto').first()).toBeVisible();
        if (tela === 'lista') {
          await area.click();
          await expect(page).toHaveURL(new RegExp(`/anuncios/${id}$`));
        }
      },
    );
  }
});
