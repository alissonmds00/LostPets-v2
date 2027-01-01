// Os fluxos críticos da publicação, com o sistema inteiro no ar. O nome do arquivo termina em
// `fluxos.spec.ts` para rodar também no projeto de desktop.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import pg from 'pg';
import { SENHA, sistemaComContas, type SistemaComContas } from './suporte/autenticacao.js';
import {
  ARQUIVO_DA_FOTO,
  dataPorExtenso,
  diaHa,
  endereco,
  type AnuncioDeTeste,
} from './suporte/sistema.js';

/** O harness do navegador com o que só a publicação usa. */
interface SistemaDePublicacao extends SistemaComContas {
  inserirAnuncioDe(contaId: string, dados?: AnuncioDeTeste): Promise<string>;
  /** Aceite só da versão anterior dos termos, de 2026-12-23. */
  gravarAceiteAnterior(contaId: string): Promise<void>;
  contarAnunciosDe(contaId: string): Promise<number>;
  /** No proxy: o próximo envio chega à API, que grava, e a resposta não volta. */
  perderARespostaDoProximoEnvio(): Promise<void>;
  /** No proxy: só os envios com fotos demoram. */
  atrasarOsEnvios(ms: number): Promise<void>;
}

let banco: pg.Pool | undefined;

async function controlarProxy(caminho: string, corpo = '') {
  const resposta = await fetch(`${endereco('controleDoProxy')}${caminho}`, { method: 'PUT', body: corpo });
  if (!resposta.ok) throw new Error(`O proxy recusou ${caminho}: ${await resposta.text()}`);
}

async function sistemaDePublicacao(): Promise<SistemaDePublicacao> {
  const base = await sistemaComContas();
  const conexoes = (banco ??= new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true }));
  return {
    ...base,
    inserirAnuncioDe: (contaId, dados) => base.inserirAnuncio(dados, contaId),
    async gravarAceiteAnterior(contaId) {
      await conexoes.query("INSERT INTO aceite (conta_id, versao, aceito_em) VALUES ($1, '2026-12-23', now())", [contaId]);
    },
    async contarAnunciosDe(contaId) {
      const { rows } = await conexoes.query<{ total: number }>(
        'SELECT count(*)::int AS total FROM anuncio WHERE conta_id = $1',
        [contaId],
      );
      return rows[0]!.total;
    },
    perderARespostaDoProximoEnvio: () => controlarProxy('/perder-resposta'),
    atrasarOsEnvios: (ms) => controlarProxy('/atrasar-envios', String(ms)),
  };
}

// Coordenada fictícia em Salvador, com casas suficientes para reconhecer o original.
const AQUI = { latitude: -12.9714217, longitude: -38.5108391, accuracy: 30 };
const WHATSAPP = '71900000001';
const CONTATO = 'Zuleica Sentinela';

const principal = (page: Page) => page.getByRole('main');

function acao(page: Page, nome: string | RegExp) {
  const opcoes = typeof nome === 'string' ? { name: nome, exact: true } : { name: nome };
  return page.getByRole('link', opcoes).or(page.getByRole('button', opcoes));
}

const publicarNoCabecalho = (page: Page) => acao(page, 'Publicar anúncio').first();
/** O botão de Conferir: o cabeçalho tem um link com o mesmo nome. */
const publicarNaConferencia = (page: Page) => principal(page).getByRole('button', { name: 'Publicar anúncio', exact: true });
const continuar = (page: Page) => acao(page, 'Continuar').click();
/** O que o mesmo botão diz quando o passo foi aberto a partir de Conferir. */
const voltarAConferir = (page: Page) => acao(page, 'Voltar a Conferir').click();
/** Tudo o que a aba guarda, como texto. */
const guardadoNaAba = (page: Page) => page.evaluate(() => JSON.stringify({ ...sessionStorage }));

/** Toca no rótulo, como a pessoa: o botão de rádio em si fica escondido. */
async function marcar(page: Page, nome: RegExp) {
  const opcao = page.getByRole('radio', { name: nome });
  await page.locator('label').filter({ has: opcao }).click();
  await expect(opcao).toBeChecked();
}

async function escolherAsFotos(page: Page) {
  const seletor = page.waitForEvent('filechooser');
  await acao(page, /^escolher (da galeria|fotos do computador)$/i).click();
  await (await seletor).setFiles(ARQUIVO_DA_FOTO);
  await expect(principal(page).getByRole('img').first()).toBeVisible();
}

async function usarALocalizacao(page: Page) {
  await marcar(page, /^sim, estou perto/i);
  await acao(page, /usar (a )?minha localização/i).click();
}

async function informarOContato(page: Page) {
  await page.getByLabel('Nome de quem vai atender', { exact: true }).fill(CONTATO);
  await page.getByLabel(/whatsapp/i).fill(WHATSAPP);
}

/** Do primeiro passo até antes de pedir a localização. */
async function preencherAteOnde(page: Page) {
  // Botão, para não tocar no filtro "Perdido" da lista. O toque já avança.
  await page.getByRole('button', { name: /^perdido/i }).click();
  await escolherAsFotos(page);
  await continuar(page);
  await marcar(page, /cachorro/i);
  await continuar(page);
}

/** Do primeiro passo até Conferir. */
async function preencherAteConferir(page: Page, titulo: string) {
  await preencherAteOnde(page);
  await usarALocalizacao(page);
  // CA-61: a sugestão vem antes da escolha.
  await expect(page.getByRole('combobox', { name: 'Cidade', exact: true })).toHaveValue('Salvador');
  await page.getByLabel('Estado', { exact: true }).selectOption('BA');
  await page.getByRole('combobox', { name: 'Cidade', exact: true }).fill('salva');
  await page.getByRole('option', { name: 'Salvador', exact: true }).click();
  await page.getByLabel('Bairro', { exact: true }).fill('Rio Vermelho');
  await continuar(page);
  // O título vem com uma sugestão.
  await expect(page.getByLabel('Título', { exact: true })).not.toHaveValue('');
  await page.getByLabel('Título', { exact: true }).fill(titulo);
  await page.getByLabel('Descrição', { exact: true }).fill('Porte médio, dócil, com coleira azul.');
  await informarOContato(page);
  await continuar(page);
  await expect(publicarNaConferencia(page)).toBeVisible();
}

async function permitirALocalizacao(contexto: BrowserContext) {
  await contexto.grantPermissions(['geolocation']);
  await contexto.setGeolocation(AQUI);
}

test(
  'CA-37 CA-38 CA-46 CA-51 CA-52 CA-53 entrar, publicar um Perdido com foto e ver o detalhe',
  async ({ page, context, browser, isMobile }) => {
    test.setTimeout(90_000);
    // Arrange: quem aceitou só a versão anterior dos termos.
    const sistema = await sistemaDePublicacao();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', senha: SENHA });
    await sistema.gravarAceiteAnterior(conta.id);
    await permitirALocalizacao(context);
    // O celular tem o menu de compartilhar; o desktop copia o link.
    await context.grantPermissions(['geolocation', 'clipboard-read', 'clipboard-write']);
    await page.addInitScript((comMenu) => {
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: comMenu
          ? async (dados: ShareData) => void sessionStorage.setItem('compartilhado', dados.url ?? '')
          : undefined,
      });
    }, isMobile);
    const titulo = 'Sumiu o Thor no Rio Vermelho';

    // Act: CA-38, o visitante vai a Entrar, passa pelos termos (CA-51) e volta ao formulário.
    await page.goto('/');
    await publicarNoCabecalho(page).click();
    await expect(page).toHaveURL(/\/entrar/);
    await page.getByLabel('E-mail', { exact: true }).fill(conta.email);
    await page.getByLabel('Senha', { exact: true }).fill(SENHA);
    await acao(page, 'Entrar com a senha').click();
    await expect(page).toHaveURL(/\/termos/);
    for (const assunto of [/telefone/i, /fotos/i, /localização aproximada/i]) {
      await expect(principal(page)).toContainText(assunto);
    }
    await acao(page, 'Aceito e tenho 18 anos ou mais').click();
    await preencherAteConferir(page, titulo);

    // CA-52: o WhatsApp e a coordenada, nem arredondada, não são guardados.
    const semOContatoNemOPonto = /90000-?0001|-12\.9|-38\.5|latitude|longitude|margem|whatsapp/i;
    await expect.poll(() => guardadoNaAba(page)).toContain(titulo);
    expect(await guardadoNaAba(page)).not.toMatch(semOContatoNemOPonto);
    expect(await guardadoNaAba(page)).not.toContain(conta.email);

    // CA-52: ao recarregar, os textos ficam; fotos, localização e WhatsApp são pedidos de novo.
    await page.reload();
    await expect(principal(page)).toContainText(titulo);
    await expect(principal(page)).toContainText('Rio Vermelho');
    await expect(principal(page)).not.toContainText(/90000-?0001/);
    for (const falta of [/fotos?/i, /localização/i, /whatsapp/i]) {
      await expect(principal(page)).toContainText(falta);
    }
    await acao(page, 'Escolher fotos').click();
    await escolherAsFotos(page);
    await voltarAConferir(page);
    await acao(page, 'Obter a localização').click();
    await usarALocalizacao(page);
    await voltarAConferir(page);
    await acao(page, 'Preencher o contato').click();
    await expect(page.getByLabel(/whatsapp/i)).toHaveValue('');
    await informarOContato(page);
    await voltarAConferir(page);
    expect(await guardadoNaAba(page)).not.toMatch(semOContatoNemOPonto);
    // Uma foto a mais, voltando pelo navegador: o botão continua respondendo.
    await acao(page, 'Alterar as fotos').click();
    await escolherAsFotos(page);
    await expect(principal(page).getByRole('listitem', { name: 'Foto 2', exact: true })).toBeVisible();
    await page.goBack();
    await publicarNaConferencia(page).click();

    // Assert: CA-37 e CA-53.
    await expect(page).toHaveURL(/\/anuncios\/[0-9a-f-]{36}$/);
    const endereco = new URL(page.url());
    await expect(principal(page)).toContainText(titulo);
    await expect(principal(page)).toContainText(/publicado/i);
    await expect(principal(page)).toContainText('Este anúncio é seu');
    await expect(acao(page, 'Editar anúncio')).toBeVisible();
    await acao(page, 'Compartilhar').click();
    const compartilhado = () =>
      page.evaluate(
        (comMenu) => (comMenu ? sessionStorage.getItem('compartilhado') : navigator.clipboard.readText()),
        isMobile,
      );
    await expect.poll(compartilhado).toContain(endereco.pathname);

    // CA-46: o contato não está no HTML de ninguém.
    for (const caminho of ['/', endereco.pathname]) {
      const html = await (await page.request.get(caminho)).text();
      expect(html).not.toContain(CONTATO);
      expect(html).not.toMatch(/90000-?0001/);
    }

    // CA-53: ninguém mais vê que é seu.
    const visitante = await (await browser.newContext()).newPage();
    await visitante.goto(endereco.href);
    await expect(principal(visitante)).toContainText(titulo);
    await expect(principal(visitante)).not.toContainText('Este anúncio é seu');
    await expect(acao(visitante, 'Editar anúncio')).toHaveCount(0);
    await visitante.context().close();

    // CA-52: publicado, o rascunho some.
    await publicarNoCabecalho(page).click();
    await expect(page.getByRole('button', { name: /^perdido/i })).not.toHaveAttribute('aria-current');
    await expect(principal(page)).not.toContainText(titulo);
    await expect(principal(page)).not.toContainText('A página foi recarregada');
    expect(await guardadoNaAba(page)).not.toContain(titulo);
  },
);

test(
  'CA-43 CA-62 longe do local ou com a localização negada, a tela oferece o CEP',
  async ({ page, context }) => {
    // Arrange: sem conceder a permissão, o navegador de teste a nega.
    const sistema = await sistemaDePublicacao();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    await sistema.entrarPeloBanco(context, conta.id);
    // Conta os pedidos de permissão e segue para o navegador de verdade.
    await page.addInitScript(() => {
      const pedir = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
      navigator.geolocation.getCurrentPosition = (...args) => {
        document.documentElement.dataset.pedidos = String(Number(document.documentElement.dataset.pedidos ?? 0) + 1);
        pedir(...args);
      };
    });
    const pedidos = () => page.evaluate(() => Number(document.documentElement.dataset.pedidos ?? 0));
    await page.goto('/');
    await publicarNoCabecalho(page).click();
    await preencherAteOnde(page);

    // Act e assert: quem não está perto recebe o CEP, sem pedido de permissão.
    await marcar(page, /^não estou perto/i);
    const cep = page.getByLabel('CEP do lugar', { exact: true });
    await expect(cep).toBeVisible();
    await expect(acao(page, 'Não sei o CEP')).toBeVisible();
    await expect(acao(page, /usar (a )?minha localização/i)).toHaveCount(0);
    expect(await pedidos()).toBe(0);

    await usarALocalizacao(page);
    // O motivo e os dois caminhos.
    await expect(principal(page)).toContainText('A localização está bloqueada');
    expect(await pedidos()).toBe(1);
    await expect(acao(page, 'Tentar de novo')).toBeVisible();
    await acao(page, 'Informar o CEP do lugar').click();
    await expect(cep).toBeFocused();
  },
);

test(
  'CA-47 editar o próprio anúncio',
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange: o editado é o mais antigo dos dois.
    const sistema = await sistemaDePublicacao();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    const id = await sistema.inserirAnuncioDe(conta.id, {
      titulo: 'Sumiu o Thor no Rio Vermelho',
      fotos: 2,
      contato: { nome: CONTATO, whatsapp: `+55${WHATSAPP}` },
      publicadoEm: new Date(Date.now() - 2 * 86_400_000).toISOString(),
    });
    await sistema.inserirAnuncio({ titulo: 'Gata encontrada na Barra', tipo: 'encontrado' });
    await sistema.entrarPeloBanco(context, conta.id);
    await permitirALocalizacao(context);
    await page.goto(`/anuncios/${id}`);
    const fotoPrincipal = principal(page).getByRole('img').first();
    const antes = await fotoPrincipal.getAttribute('src');

    // Act: a edição abre em Conferir; a ordem das fotos muda sem arrastar (RNF-15).
    await acao(page, 'Editar anúncio').click();
    await expect(acao(page, 'Salvar alterações')).toBeVisible();
    await expect(principal(page)).toContainText('Foto nova tira o anúncio do ar por um tempo');
    await expect(principal(page)).toContainText('assim que você salvar');
    await acao(page, /alterar.*título/i).click();
    await page.getByLabel('Título', { exact: true }).fill('Thor segue sumido no Rio Vermelho');
    await acao(page, 'Voltar a Conferir').click();
    await acao(page, /alterar.*fotos/i).click();
    await acao(page, /^usar como principal/i).last().click();
    // Uma foto nova entra no fim, junto das que ficam.
    await escolherAsFotos(page);
    await expect(principal(page).getByRole('listitem', { name: 'Foto 3', exact: true })).toBeVisible();
    await acao(page, 'Voltar a Conferir').click();
    // A localização é mantida até a pessoa pedir a troca.
    await expect(principal(page)).toContainText('Continua a mesma, de cerca de 1 km.');
    await acao(page, 'Trocar a localização').click();
    await expect(principal(page)).toContainText('O anúncio continua com a localização que já tem.');
    // Sem a troca, a cidade é só texto: a API ignoraria outra.
    await expect(principal(page)).toContainText('Salvador–BA');
    await expect(page.getByLabel('Estado', { exact: true })).toHaveCount(0);
    await acao(page, 'Trocar a localização').click();
    await usarALocalizacao(page);
    await acao(page, 'Voltar a Conferir').click();
    await expect(principal(page)).toContainText('perto de você');
    await expect(principal(page)).not.toContainText('assim que você salvar');
    // Ouvida desde antes do toque: a tela de espera pode durar pouco.
    const espera = page.waitForURL(new RegExp(`/anuncios/${id}/espera$`));
    await acao(page, 'Salvar alterações').click();

    // Assert: com foto nova, a tela de espera abre o anúncio quando ela passa.
    await espera;
    await expect(principal(page)).toContainText('As alterações foram salvas. Como há foto nova');
    await expect(page).toHaveURL(new RegExp(`/anuncios/${id}$`), { timeout: 30_000 });
    await expect(principal(page)).toContainText('Alterações salvas');
    await page.reload();
    await expect(principal(page)).toContainText('Thor segue sumido no Rio Vermelho');
    await expect(fotoPrincipal).not.toHaveAttribute('src', antes!);
    await expect(principal(page)).toContainText('1 de 3');
    await page.goto('/');
    const titulos = principal(page).getByRole('heading', { name: /Gata encontrada|Thor segue/ });
    await expect(titulos).toHaveText([/Gata encontrada/, /Thor segue/]);
  },
);

test(
  'CA-41 CA-45 RNF-14 falhar no envio, tentar de novo e não duplicar',
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange
    const sistema = await sistemaDePublicacao();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    await sistema.entrarPeloBanco(context, conta.id);
    await permitirALocalizacao(context);
    await page.goto('/');
    await publicarNoCabecalho(page).click();
    await preencherAteConferir(page, 'Sumiu o Thor no Rio Vermelho');

    // Act: a API está fora.
    await sistema.simularApi('fora');
    await publicarNaConferencia(page).click();
    // Assert: o formulário continua preenchido.
    await expect(acao(page, 'Tentar de novo')).toBeVisible();
    await expect(principal(page)).toContainText('Sumiu o Thor no Rio Vermelho');
    await expect(principal(page).getByRole('img').first()).toBeVisible();

    // Act: a API grava, e a resposta se perde.
    await sistema.simularApi('normal');
    await sistema.perderARespostaDoProximoEnvio();
    await acao(page, 'Tentar de novo').click();
    // Assert
    await expect.poll(() => sistema.contarAnunciosDe(conta.id)).toBe(1);
    await expect(acao(page, 'Tentar de novo')).toBeEnabled();
    // O anúncio existe: a tela não pode negar.
    await expect(principal(page)).toContainText('pode ser que ele tenha sido publicado');
    await expect(principal(page)).not.toContainText('não foi publicado');

    // Act: a resposta demora mais que os 5 segundos das outras chamadas (RNF-14).
    await sistema.atrasarOsEnvios(8_000);
    await acao(page, 'Tentar de novo').click();
    // Assert: o andamento é dito a leitores de tela, que ficam no lugar do botão.
    await expect(page.getByRole('progressbar', { name: 'Envio do anúncio' })).toBeFocused();
    await expect(principal(page).getByRole('status').filter({ hasText: 'Publicando o anúncio' })).toBeAttached();
    await expect(page).toHaveURL(/\/anuncios\/[0-9a-f-]{36}$/, { timeout: 20_000 });
    expect(await sistema.contarAnunciosDe(conta.id)).toBe(1);
  },
);

test(
  'CA-41 CA-53 o que mudou depois de um envio sem resposta não se perde',
  async ({ page, context }) => {
    // Arrange: a API grava o primeiro envio, e a resposta se perde.
    const sistema = await sistemaDePublicacao();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    await sistema.entrarPeloBanco(context, conta.id);
    await permitirALocalizacao(context);
    await page.goto('/publicar');
    await preencherAteConferir(page, 'Sumiu o Thor no Rio Vermelho');
    await sistema.perderARespostaDoProximoEnvio();
    await publicarNaConferencia(page).click();
    await expect(acao(page, 'Tentar de novo')).toBeVisible();

    // Act: o título muda antes de tentar de novo.
    await acao(page, /alterar.*título/i).click();
    await page.getByLabel('Título', { exact: true }).fill('A Mel também sumiu');
    await voltarAConferir(page);
    await publicarNaConferencia(page).click();

    // Assert: nada é dado por publicado, e o que foi escrito continua na tela e na aba.
    await expect(principal(page)).toContainText('As mudanças que você fez depois não entraram nele.');
    await expect(acao(page, 'Ver o anúncio publicado')).toBeVisible();
    await expect(principal(page)).toContainText('A Mel também sumiu');
    expect(await guardadoNaAba(page)).toContain('A Mel também sumiu');
    expect(await sistema.contarAnunciosDe(conta.id)).toBe(1);

    // Act e assert: como outro anúncio, com o que está na tela.
    await acao(page, 'Publicar como outro anúncio').click();
    await expect(page).toHaveURL(/\/anuncios\/[0-9a-f-]{36}$/);
    await expect(principal(page)).toContainText('A Mel também sumiu');
    expect(await sistema.contarAnunciosDe(conta.id)).toBe(2);
  },
);

test(
  'CA-40 no limite, o aviso aparece antes do formulário',
  async ({ page, context }) => {
    // Arrange: cinco anúncios de dois dias atrás.
    const sistema = await sistemaDePublicacao();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    const publicadoEm = new Date(Date.now() - 2 * 86_400_000).toISOString();
    for (let i = 0; i < 5; i++) await sistema.inserirAnuncioDe(conta.id, { publicadoEm });
    await sistema.entrarPeloBanco(context, conta.id);
    await page.goto('/');

    // Act
    await publicarNoCabecalho(page).click();

    // Assert: a próxima vaga abre 30 dias depois, e nenhum passo é oferecido.
    await expect(principal(page)).toContainText('Cada conta publica até 5 anúncios em 30 dias, e você já usou os 5.');
    await expect(principal(page)).toContainText(dataPorExtenso(diaHa(-28)));
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(acao(page, 'Continuar')).toHaveCount(0);
  },
);

// Endereço por CEP.

/** Da tabela do E2E, com o que o ViaCEP falso responde. */
const CEP = { digitos: '40020000', comMascara: '40020-000', rua: 'Praça Municipal', bairro: 'Comércio' };

async function lerLocalDoAnuncio(id: string) {
  const { rows } = await banco!.query<{ origem: string; cidade: string }>(
    'SELECT origem_do_ponto AS origem, cidade FROM anuncio WHERE id = $1',
    [id],
  );
  return rows[0];
}

/** Com a sessão aberta, chega ao passo Onde e quando. */
async function abrirOnde(page: Page, context: BrowserContext) {
  const sistema = await sistemaDePublicacao();
  const conta = await sistema.gravarConta({ aceitouTermos: true });
  await sistema.entrarPeloBanco(context, conta.id);
  await page.goto('/publicar');
  await preencherAteOnde(page);
}

/** Do bairro preenchido até o anúncio publicado; devolve o identificador. */
async function concluirEPublicar(page: Page, origemEmConferir: RegExp) {
  await continuar(page);
  await page.getByLabel('Título', { exact: true }).fill('Sumiu o Thor');
  await page.getByLabel('Descrição', { exact: true }).fill('Porte médio, dócil, com coleira azul.');
  await informarOContato(page);
  await continuar(page);
  await expect(principal(page)).toContainText(origemEmConferir);
  await expect(principal(page)).not.toContainText(CEP.comMascara);
  await publicarNaConferencia(page).click();
  await expect(page).toHaveURL(/\/anuncios\/[0-9a-f-]{36}$/);
  return new URL(page.url()).pathname.split('/').at(-1)!;
}

test(
  'CA-54 CA-60 CA-62 longe do local, publicar pelo CEP',
  async ({ page, context }) => {
    // Arrange
    await abrirOnde(page, context);

    // Act: CA-62, quem não está perto recebe o CEP e o caminho manual.
    await marcar(page, /^não estou perto/i);
    await expect(acao(page, 'Não sei o CEP')).toBeVisible();
    await page.getByLabel('CEP do lugar', { exact: true }).fill(CEP.digitos);

    // Assert: CA-54, o endereço para conferir e o bairro preenchido e editável.
    await expect(principal(page)).toContainText(`${CEP.rua}, ${CEP.bairro}, Salvador–BA`);
    await expect(acao(page, 'Trocar o CEP')).toBeVisible();
    await expect(page.getByLabel('Bairro', { exact: true })).toHaveValue(CEP.bairro);
    const id = await concluirEPublicar(page, /pelo CEP/i);

    // Assert: CA-60.
    expect(await lerLocalDoAnuncio(id)).toEqual({ origem: 'cep', cidade: 'Salvador' });
    await expect(principal(page)).not.toContainText(CEP.comMascara);
  },
);

test(
  'CA-56 CA-62 sem saber o CEP, escolher a cidade e publicar no centro dela',
  async ({ page, context }) => {
    // Arrange: sem conceder a permissão, o navegador de teste a nega.
    await abrirOnde(page, context);

    // Act: CA-62, a permissão negada leva ao CEP e ao caminho manual.
    await usarALocalizacao(page);
    await expect(principal(page)).toContainText('A localização está bloqueada');
    await acao(page, 'Informar o CEP do lugar').click();
    const cep = page.getByLabel('CEP do lugar', { exact: true });
    await expect(cep).toBeVisible();
    // Com o CEP pela metade, o erro que surge ao sair do campo não pode engolir o toque.
    await cep.fill('4002');
    await acao(page, 'Não sei o CEP').click();
    // Sem a cidade, não há centro a anunciar.
    await expect(page.getByLabel('Estado', { exact: true })).toBeVisible();
    await expect(principal(page)).not.toContainText(/no centro de/i);
    await page.getByLabel('Estado', { exact: true }).selectOption('BA');
    await page.getByRole('combobox', { name: 'Cidade', exact: true }).fill('salva');
    await page.getByRole('option', { name: 'Salvador', exact: true }).click();
    await page.getByLabel('Bairro', { exact: true }).fill('Rio Vermelho');

    // Assert: CA-56.
    await expect(principal(page)).toContainText('O ponto do anúncio ficará no centro de Salvador');
    const id = await concluirEPublicar(page, /no centro de Salvador/i);
    expect(await lerLocalDoAnuncio(id)).toEqual({ origem: 'cidade', cidade: 'Salvador' });
  },
);

test(
  'CA-61 com a localização do aparelho, a cidade vem preenchida e trocá-la só avisa',
  async ({ page, context }) => {
    // Arrange
    await permitirALocalizacao(context);
    await abrirOnde(page, context);

    // Act
    await usarALocalizacao(page);

    // Assert: a cidade do CEP mais próximo, sem aviso.
    const cidade = page.getByRole('combobox', { name: 'Cidade', exact: true });
    await expect(cidade).toHaveValue('Salvador');
    await expect(page.getByLabel('Estado', { exact: true })).toHaveValue('BA');
    await expect(principal(page)).not.toContainText(/não parece combinar/i);

    // Act: trocar a cidade.
    await cidade.fill('lauro');
    await page.getByRole('option', { name: 'Lauro de Freitas', exact: true }).click();

    // Assert: avisa e não impede.
    await expect(principal(page)).toContainText(/não parece combinar/i);
    // A escolha não é desfeita ao obter o ponto de novo.
    await acao(page, 'Obter de novo').click();
    await expect(cidade).toHaveValue('Lauro de Freitas');
    await page.getByLabel('Bairro', { exact: true }).fill('Centro');
    const id = await concluirEPublicar(page, /perto de você/i);
    expect(await lerLocalDoAnuncio(id)).toEqual({ origem: 'aparelho', cidade: 'Lauro de Freitas' });
  },
);
