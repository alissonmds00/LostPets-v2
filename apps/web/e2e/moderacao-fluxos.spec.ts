// Os quatro fluxos críticos de "Moderação de fotos", com o sistema inteiro no ar: API, worker, Redis e o simulador da
// OpenAI no `compose.e2e.yaml`. O nome do arquivo termina em `fluxos.spec.ts` para rodar também no projeto de desktop.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import pg from 'pg';
import {
  ALTURA_DO_CASO,
  COLUNA,
  FOTO_DE_CASO,
  PAGINA_DA_FILA,
  TEXTO,
  type Verificacao,
} from '../../api/test/suporte/nomes-da-moderacao.js';
import { sistemaComContas } from './suporte/autenticacao.js';
import { CAMINHO_DOS_MEUS_ANUNCIOS, item, principal } from './suporte/encerramento.js';
import { endereco } from './suporte/sistema.js';

const AQUI = { latitude: -12.9714217, longitude: -38.5108391, accuracy: 30 };
/** A URL do anúncio no ar, sem nada depois do identificador: a tela de espera não pode casar. */
const ANUNCIO_NO_AR = /\/anuncios\/[0-9a-f-]{36}$/;

let banco: pg.Pool | undefined;

async function sistemaDeModeracao() {
  const base = await sistemaComContas();
  const conexoes = (banco ??= new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true }));

  /** As fotos de um anúncio gravado, na ordem, com o resultado dado a cada uma. */
  async function gravarVerificacoes(id: string, ...verificacoes: Verificacao[]): Promise<string[]> {
    for (const [i, verificacao] of verificacoes.entries()) {
      await conexoes.query(`UPDATE anuncio_foto SET ${COLUNA.verificacao} = $3 WHERE anuncio_id = $1 AND ordem = $2`, [
        id,
        i + 1,
        verificacao,
      ]);
    }
    const { rows } = await conexoes.query<{ chave: string }>(
      'SELECT chave FROM anuncio_foto WHERE anuncio_id = $1 ORDER BY ordem',
      [id],
    );
    return rows.map(({ chave }) => chave);
  }

  return {
    ...base,
    gravarVerificacoes,
    async gravarAdministrador() {
      const conta = await base.gravarConta({ nome: 'Adalberto Moderador', aceitouTermos: true });
      await conexoes.query("UPDATE conta SET papel = 'administrador' WHERE id = $1", [conta.id]);
      return conta;
    },
    async marcarEntradaEmAnalise(id: string) {
      await conexoes.query(`UPDATE anuncio SET ${COLUNA.emAnaliseDesde} = now() WHERE id = $1`, [id]);
    },
  };
}

type Sistema = Awaited<ReturnType<typeof sistemaDeModeracao>>;

async function entrarComo(sistema: Sistema, context: BrowserContext, contaId: string) {
  // Sai da página antes: o web renova o cookie em todo GET, e um em voo traria de volta a conta anterior.
  for (const pagina of context.pages()) await pagina.goto('about:blank');
  await context.clearCookies();
  await sistema.entrarPeloBanco(context, contaId);
}

function acao(page: Page, nome: string | RegExp) {
  const opcoes = typeof nome === 'string' ? { name: nome, exact: true } : { name: nome };
  return page.getByRole('link', opcoes).or(page.getByRole('button', opcoes));
}

/** Toca no rótulo, como a pessoa: o botão de rádio em si fica escondido. */
async function marcar(page: Page, nome: RegExp) {
  await page.locator('label').filter({ has: page.getByRole('radio', { name: nome }) }).click();
}

/** Desenha no navegador a foto que o simulador reconhece pelas dimensões, sem arquivo nenhum. */
async function fotoDoCaso(page: Page, largura: number) {
  const base64 = await page.evaluate(
    ([w, h]) => {
      const tela = document.createElement('canvas');
      tela.width = w!;
      tela.height = h!;
      const pincel = tela.getContext('2d')!;
      pincel.fillStyle = '#b5651d';
      pincel.fillRect(0, 0, w!, h!);
      return tela.toDataURL('image/jpeg').split(',')[1]!;
    },
    [largura, ALTURA_DO_CASO],
  );
  return { name: 'caso.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(base64, 'base64') };
}

/** O caminho curto da publicação, do primeiro passo até tocar em publicar. */
async function publicarPelaTela(page: Page, context: BrowserContext, titulo: string, largura: number) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(AQUI);
  await page.goto('/publicar');
  await page.getByRole('button', { name: /^perdido/i }).click();
  const seletor = page.waitForEvent('filechooser');
  await acao(page, /^escolher (da galeria|fotos do computador)$/i).click();
  await (await seletor).setFiles(await fotoDoCaso(page, largura));
  await expect(principal(page).getByRole('img').first()).toBeVisible();
  await acao(page, 'Continuar').click();
  await marcar(page, /cachorro/i);
  await acao(page, 'Continuar').click();
  await marcar(page, /^sim, estou perto/i);
  await acao(page, /usar (a )?minha localização/i).click();
  await expect(page.getByRole('combobox', { name: 'Cidade', exact: true })).toHaveValue('Salvador');
  await page.getByLabel('Bairro', { exact: true }).fill('Rio Vermelho');
  await acao(page, 'Continuar').click();
  await page.getByLabel('Título', { exact: true }).fill(titulo);
  await page.getByLabel('Descrição', { exact: true }).fill('Porte médio, dócil, com coleira azul.');
  await page.getByLabel('Nome de quem vai atender', { exact: true }).fill('Zuleica Sentinela');
  await page.getByLabel(/whatsapp/i).fill('71900000001');
  await acao(page, 'Continuar').click();
  await expect(principal(page)).toContainText('O anúncio aparece na lista depois que conferirmos as fotos.');
  await principal(page).getByRole('button', { name: 'Publicar anúncio', exact: true }).click();
}

/** Um item da fila do administrador. */
const naFila = (page: Page, titulo: string) => principal(page).getByRole('article').filter({ hasText: titulo });

/** O resultado vem do worker: recarrega a fila até o item aparecer. */
async function abrirAFilaCom(page: Page, titulo: string) {
  await expect(async () => {
    await page.goto(PAGINA_DA_FILA);
    await expect(naFila(page, titulo)).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
}

test(
  'CA-94 CA-106 CA-53 publicar, ver a tela de espera e cair no anúncio no ar',
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange: a foto demora alguns segundos no simulador.
    const sistema = await sistemaDeModeracao();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', aceitouTermos: true });
    await entrarComo(sistema, context, conta.id);
    const titulo = 'Sumiu o Thor no Rio Vermelho';

    // Act
    await publicarPelaTela(page, context, titulo, FOTO_DE_CASO.lenta.largura);

    // Assert: CA-106, a espera; ainda não há confirmação de publicação.
    await expect(principal(page)).toContainText(TEXTO.conferindo);
    await expect(principal(page)).not.toContainText('Este anúncio é seu');
    // CA-94 e CA-53: a tela de espera abre o anúncio no ar, com a confirmação.
    await expect(page).toHaveURL(ANUNCIO_NO_AR, { timeout: 30_000 });
    await expect(principal(page)).toContainText(titulo);
    await expect(principal(page)).toContainText(/publicado/i);
    await expect(principal(page)).toContainText('Este anúncio é seu');
    await expect(acao(page, 'Compartilhar')).toBeVisible();
  },
);

test(
  'CA-96 CA-101 CA-102 CA-104 CA-106 CA-107 foto retida: o anunciante espera, e o administrador libera',
  async ({ page, context }) => {
    test.setTimeout(120_000);
    // Arrange: o relógio do navegador é controlado, para o minuto da espera não passar de verdade.
    await page.clock.install();
    const sistema = await sistemaDeModeracao();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', aceitouTermos: true });
    const admin = await sistema.gravarAdministrador();
    await entrarComo(sistema, context, conta.id);
    const titulo = 'Achei uma gata na Barra';

    // Act: publicar e esperar mais de um minuto.
    await publicarPelaTela(page, context, titulo, FOTO_DE_CASO.retida.largura);
    await expect(principal(page)).toContainText(TEXTO.conferindo);
    await page.clock.fastForward('01:05');

    // Assert: CA-106, a pessoa pode sair e acompanhar em "Meus anúncios".
    await expect(principal(page)).toContainText(TEXTO.demorou);
    await expect(principal(page)).toContainText(TEXTO.meusAnuncios);
    await expect(page).not.toHaveURL(ANUNCIO_NO_AR);
    // CA-107: lá, só "Em análise", sem dizer por quê.
    await page.goto(CAMINHO_DOS_MEUS_ANUNCIOS);
    await expect(item(page, titulo)).toContainText(TEXTO.emAnalise);
    await expect(principal(page)).not.toContainText(/retida|sexual|motivo/i);
    // CA-104: sem papel, não há item no menu, e a página é a de um endereço que não existe.
    await expect(acao(page, TEXTO.itemDoMenu)).toHaveCount(0);
    await page.goto('/endereco-que-nao-existe');
    const inexistente = await page.getByRole('heading', { level: 1 }).innerText();
    await page.goto(PAGINA_DA_FILA);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(inexistente);

    // CA-101: o administrador vê a quantidade no menu e o item na fila.
    await entrarComo(sistema, context, admin.id);
    await abrirAFilaCom(page, titulo);
    await expect(acao(page, TEXTO.itemDoMenu)).toContainText('1');
    await expect(naFila(page, titulo)).toContainText(TEXTO.fotoRetida);

    // CA-102: libera cobrindo a foto.
    await naFila(page, titulo).getByRole('checkbox', { name: TEXTO.cobrir }).check();
    await naFila(page, titulo).getByRole('button', { name: TEXTO.liberar, exact: true }).click();
    await expect(principal(page)).toContainText(TEXTO.filaVazia);
    await context.clearCookies();
    await page.goto('/');
    await acao(page, new RegExp(titulo)).first().click();
    await expect(page).toHaveURL(ANUNCIO_NO_AR);
    await expect(principal(page).getByRole('button', { name: TEXTO.revelar })).toBeVisible();
  },
);

test(
  'CA-97 CA-98 a foto coberta na lista, revelada no detalhe e fora da prévia do link',
  async ({ page, request }) => {
    // Arrange: um anúncio com a principal coberta e outro com todas cobertas.
    const sistema = await sistemaDeModeracao();
    const parcial = await sistema.inserirAnuncio({ titulo: 'Cão ferido na estrada', fotos: 2 });
    const [coberta, limpa] = await sistema.gravarVerificacoes(parcial, 'coberta', 'aprovada');
    const toda = await sistema.inserirAnuncio({ titulo: 'Gato machucado no telhado', fotos: 2 });
    await sistema.gravarVerificacoes(toda, 'coberta', 'coberta');

    // Act e assert: CA-97, na lista o toque abre o anúncio; no detalhe, revela.
    await page.goto('/');
    const cartao = principal(page).getByRole('link', { name: /Cão ferido na estrada/ });
    // O link é só o título: o motivo fica no cartaz em volta dele.
    await expect(principal(page).getByRole('article').filter({ hasText: 'Cão ferido na estrada' })).toContainText(TEXTO.fotoCoberta);
    await cartao.click();
    await expect(page).toHaveURL(new RegExp(`/anuncios/${parcial}$`));
    const revelar = principal(page).getByRole('button', { name: TEXTO.revelar });
    await expect(revelar).toHaveCount(1);
    await expect(principal(page).locator(`img[src*="${coberta}"]`)).toHaveCount(0);
    await revelar.press('Enter');
    await expect(revelar).toHaveCount(0);
    await expect(principal(page).getByRole('group', { name: 'Foto revelada' })).toBeFocused();
    await expect(principal(page).locator(`img[src*="${coberta}"]`)).toBeVisible();
    // Cobrir de novo devolve o foco ao botão; agora, por toque.
    await acao(page, 'Cobrir a foto de novo').click();
    await expect(revelar).toBeFocused();
    await revelar.click();
    await expect(revelar).toHaveCount(0);
    // A escolha não é guardada.
    await page.reload();
    await expect(revelar).toHaveCount(1);

    // CA-98: o HTML cru, como o robô de prévia lê.
    const cabeca = async (id: string) => {
      const html = await (await request.get(`/anuncios/${id}`, { headers: { 'user-agent': 'WhatsApp/2.23' } })).text();
      await page.setContent(`<html>${html.slice(0, html.indexOf('</head>'))}</head><body></body></html>`);
    };
    const imagem = page.locator('meta[property="og:image"]');
    await cabeca(parcial);
    await expect(imagem.first()).toHaveAttribute('content', new RegExp(`${limpa!.split('/').at(-1)}`));
    await expect(page.locator(`meta[content*="${coberta!.split('/').at(-1)}"]`)).toHaveCount(0);
    await cabeca(toda);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Gato machucado no telhado/);
    await expect(imagem).toHaveCount(0);
  },
);

test(
  'CA-103 o administrador suspende, e o anunciante vê o estado em "Meus anúncios"',
  async ({ page, context }) => {
    // Arrange: um anúncio já retido.
    const sistema = await sistemaDeModeracao();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', aceitouTermos: true });
    const admin = await sistema.gravarAdministrador();
    const titulo = 'Filhotes para adoção em Brotas';
    const id = await sistema.inserirAnuncio({ titulo, tipo: 'doacao', estado: 'em_analise', fotos: 1 }, conta.id);
    await sistema.gravarVerificacoes(id, 'retida');
    await sistema.marcarEntradaEmAnalise(id);

    // Act: a suspensão pede confirmação, e avisa que não tem volta.
    await entrarComo(sistema, context, admin.id);
    await abrirAFilaCom(page, titulo);
    const suspender = naFila(page, titulo).getByRole('button', { name: TEXTO.suspender, exact: true });
    await suspender.press('Enter');
    await expect(page.getByRole('heading', { name: 'Suspender este anúncio?' })).toBeFocused();
    await expect(page.getByText(TEXTO.semVolta)).toBeVisible();
    // Desistir devolve o foco.
    await page.getByRole('button', { name: 'Cancelar', exact: true }).press('Enter');
    await expect(suspender).toBeFocused();
    await suspender.click();
    await page.getByRole('button', { name: new RegExp(`^${TEXTO.suspender}`) }).last().click();
    await expect(principal(page)).toContainText(TEXTO.filaVazia);

    // Assert
    await entrarComo(sistema, context, conta.id);
    await page.goto(CAMINHO_DOS_MEUS_ANUNCIOS);
    const linha = item(page, titulo);
    await expect(linha).toContainText(TEXTO.suspenso);
    await expect(linha.getByRole('link', { name: /^(Editar|Encerrar)/ })).toHaveCount(0);
    await context.clearCookies();
    await page.goto(`/anuncios/${id}`);
    await expect(principal(page)).not.toContainText(titulo);
  },
);

test('CA-107 editar um anúncio Em análise não promete mudança ao salvar', async ({ page, context }) => {
  const sistema = await sistemaDeModeracao();
  const conta = await sistema.gravarConta({ aceitouTermos: true });
  const titulo = 'Gato perdido na Pituba';
  await sistema.inserirAnuncio(
    { titulo, estado: 'em_analise', fotos: 1, contato: { nome: 'Joana', whatsapp: '+5571999990000' } },
    conta.id,
  );

  await entrarComo(sistema, context, conta.id);
  await page.goto(CAMINHO_DOS_MEUS_ANUNCIOS);
  await item(page, titulo).getByRole('link', { name: /^Editar/ }).click();

  await expect(principal(page)).toContainText('A data e a posição na lista continuam as mesmas.');
  await expect(principal(page)).not.toContainText('assim que você salvar');
});
