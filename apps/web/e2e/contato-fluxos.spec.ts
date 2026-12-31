// Os três fluxos críticos de "Contato e auditoria", com o sistema inteiro no ar. O nome do arquivo termina em
// `fluxos.spec.ts` para rodar também no projeto de desktop.
// Para ativar um fluxo, confira `suporte/contato.ts` e troque `test.skip(titulo, pendente(...), corpo)` por
// `test(titulo, corpo)`.
import { expect, test, type Page } from '@playwright/test';
import { SENHA } from './suporte/autenticacao.js';
import {
  acao,
  ALERTA,
  CAMINHO_DOS_MEUS_ANUNCIOS,
  caminhoDeQuemPediu,
  horaEscrita,
  item,
  principal,
  sistemaDeContato,
  TEXTO,
} from './suporte/contato.js';
import { CONTATO_SENTINELA, dataPorExtenso, diaHa, TRECHOS_PROIBIDOS } from './suporte/sistema.js';

/** Recebe o motivo literal, para a busca textual achar cada CA pendente. */
const pendente = (...motivos: string[]) => ({
  annotation: motivos.map((description) => ({ type: 'skip', description })),
});

/** Com a página em Entrar. A entrada com senha passa sempre pelos termos, que levam à origem quem já aceitou. */
async function entrarComASenha(page: Page, email: string) {
  await expect(page).toHaveURL(/\/entrar/);
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(SENHA);
  await acao(page, 'Entrar com a senha').click();
}

const noCaminho = (caminho: string) => (url: URL) => url.pathname === caminho;
const soDigitos = (texto: string) => texto.replace(/\D/g, '');
const HORA = 3_600_000;

test.skip(
  'CA-85 CA-86 CA-88 CA-89 CA-93 entrar, pedir o contato, ver os botões e o alerta, voltar e rever',
  pendente('pendente: CA-85', 'pendente: CA-86', 'pendente: CA-88', 'pendente: CA-89', 'pendente: CA-93'),
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange: quem aceitou só a versão anterior dos termos e não entrou.
    const sistema = await sistemaDeContato();
    const conta = await sistema.gravarConta({ nome: 'Joana Prado', senha: SENHA });
    await sistema.gravarAceiteAnterior(conta.id);
    const titulo = 'Sumiu o Thor no Rio Vermelho';
    const id = await sistema.inserirAnuncio({ titulo, contato: CONTATO_SENTINELA });
    const outro = await sistema.inserirAnuncio({ titulo: 'Gata na Barra', tipo: 'encontrado', contato: CONTATO_SENTINELA });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await sistema.limparLogsDoWeb();

    // CA-86: o visitante entende por que precisa entrar, passa pelos termos (CA-93) e volta ao anúncio.
    await page.goto(`/anuncios/${id}`);
    await expect(principal(page)).toContainText(TEXTO.pedirParaEntrar);
    await expect(acao(page, TEXTO.verContato)).toHaveCount(0);
    await principal(page).getByRole('link', { name: 'Entrar', exact: true }).click();
    await entrarComASenha(page, conta.email);
    await expect(page).toHaveURL(/\/termos/);
    await expect(principal(page)).toContainText(/primeiro nome/i);
    await expect(principal(page)).not.toContainText(TEXTO.aindaNaoDisponivel);
    await acao(page, 'Aceito e tenho 18 anos ou mais').click();
    await expect(page).toHaveURL(noCaminho(`/anuncios/${id}`));

    // CA-86: nada é liberado sozinho. Antes de pedir, a tela avisa o que o anunciante verá.
    await expect(acao(page, TEXTO.verContato)).toBeVisible();
    await expect(principal(page)).toContainText(/primeiro nome/i);
    await expect(principal(page)).not.toContainText(CONTATO_SENTINELA.nome);
    expect(await sistema.contarPedidos(conta.id)).toBe(0);

    // CA-89: com a API fora, o botão passa a "Tentar de novo" e nada é gravado.
    await sistema.simularApi('fora');
    await acao(page, TEXTO.verContato).click();
    await expect(acao(page, TEXTO.tentarDeNovo)).toBeVisible();
    await expect(principal(page)).not.toContainText(CONTATO_SENTINELA.nome);
    expect(await sistema.contarPedidos(conta.id)).toBe(0);
    await sistema.simularApi('normal');

    // Act: o primeiro dos 2 toques até a conversa.
    await acao(page, TEXTO.tentarDeNovo).click();

    // Assert: CA-85, na própria página, o nome, o número, o alerta e os dois botões.
    await expect(principal(page)).toContainText(CONTATO_SENTINELA.nome);
    await expect(principal(page)).toContainText(/98765-?0123/);
    await expect(principal(page)).toContainText(ALERTA.perdido.aQuemPede);
    await expect(page).toHaveURL(noCaminho(`/anuncios/${id}`));
    const conversa = new URL(
      (await principal(page).getByRole('link', { name: TEXTO.abrirNoWhatsApp }).getAttribute('href'))!,
    );
    expect(conversa.href).toContain(soDigitos(CONTATO_SENTINELA.whatsapp));
    const mensagem = conversa.searchParams.get('text')!;
    expect(mensagem).toContain(titulo);
    expect(mensagem).toContain(`/anuncios/${id}`);
    await acao(page, TEXTO.copiarNumero).click();
    await expect(principal(page)).toContainText(TEXTO.copiado);
    expect(soDigitos(await page.evaluate(() => navigator.clipboard.readText()))).toContain('71987650123');
    expect(await sistema.contarPedidos(conta.id)).toBe(1);

    // CA-85: o contato não vem no HTML, nem com a sessão, nem na URL, nem nos logs do web.
    for (const caminho of ['/', `/anuncios/${id}`]) {
      const html = await (await page.request.get(caminho)).text();
      for (const trecho of TRECHOS_PROIBIDOS) expect(html).not.toContain(trecho);
    }
    const logs = (await sistema.lerLogsDoWeb()).join('\n');
    for (const trecho of TRECHOS_PROIBIDOS) {
      expect(logs).not.toContain(trecho);
      expect(page.url()).not.toContain(trecho);
    }

    // CA-88: ao voltar, "Rever contato" traz o número atual, sem outro pedido.
    await sistema.trocarWhatsapp(id, '+5571912345678');
    await page.reload();
    await expect(principal(page)).not.toContainText(CONTATO_SENTINELA.nome);
    await acao(page, TEXTO.reverContato).click();
    await expect(principal(page)).toContainText(/91234-?5678/);
    expect(await sistema.contarPedidos(conta.id)).toBe(1);

    // CA-86: o anúncio sai do ar com a página aberta.
    await page.goto(`/anuncios/${outro}`);
    await expect(acao(page, TEXTO.verContato)).toBeVisible();
    await sistema.suspender(outro);
    await acao(page, TEXTO.verContato).click();
    await expect(principal(page)).toContainText(TEXTO.saiuDoAr);
    await expect(principal(page)).not.toContainText(CONTATO_SENTINELA.nome);
    expect(await sistema.contarPedidos(conta.id)).toBe(1);
  },
);

test.skip(
  'CA-87 CA-88 CA-93 no limite, ler quando poderá pedir de novo e ainda rever o que já pediu',
  pendente('pendente: CA-87', 'pendente: CA-88', 'pendente: CA-93'),
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange: cinco pedidos há uma hora.
    const sistema = await sistemaDeContato();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    await sistema.entrarPeloBanco(context, conta.id);
    const instante = Date.now() - HORA;
    const anuncios: string[] = [];
    for (const tipo of ['encontrado', 'doacao', 'perdido', 'perdido', 'perdido'] as const) {
      const anuncio = await sistema.inserirAnuncio({ tipo, contato: CONTATO_SENTINELA });
      await sistema.gravarPedido(conta.id, anuncio, new Date(instante).toISOString());
      anuncios.push(anuncio);
    }
    const sexto = await sistema.inserirAnuncio({ contato: CONTATO_SENTINELA });
    await page.goto(`/anuncios/${sexto}`);

    // Act
    await acao(page, TEXTO.verContato).click();

    // Assert: CA-87, a recusa diz o momento, 24 horas depois do pedido mais antigo.
    await expect(principal(page)).toContainText(TEXTO.limite);
    await expect(principal(page)).toContainText(horaEscrita(instante + 24 * HORA));
    await expect(principal(page)).not.toContainText(CONTATO_SENTINELA.nome);
    expect(await sistema.contarPedidos(conta.id)).toBe(5);

    // CA-88: mesmo no limite, rever funciona. CA-93: o alerta é o do tipo.
    for (const [indice, tipo] of (['encontrado', 'doacao'] as const).entries()) {
      await page.goto(`/anuncios/${anuncios[indice]}`);
      await acao(page, TEXTO.reverContato).click();
      await expect(principal(page)).toContainText(CONTATO_SENTINELA.nome);
      await expect(principal(page)).toContainText(ALERTA[tipo].aQuemPede);
    }
    expect(await sistema.contarPedidos(conta.id)).toBe(5);
  },
);

test.skip(
  'CA-91 CA-92 CA-93 o anunciante vê a quantidade e abre "Quem pediu o contato"',
  pendente('pendente: CA-91', 'pendente: CA-92', 'pendente: CA-93'),
  async ({ page }) => {
    test.setTimeout(90_000);
    // Arrange: três pedidos no Perdido, um deles de uma conta já excluída, e nenhum na Doação.
    const sistema = await sistemaDeContato();
    const dono = await sistema.gravarConta({ nome: 'Marina Prado', senha: SENHA, aceitouTermos: true });
    const ana = await sistema.gravarConta({ nome: 'Ana Paula Souza' });
    const bruno = await sistema.gravarConta({ nome: 'Bruno Lima' });
    const titulo = 'Thor na praça';
    const perdido = await sistema.inserirAnuncio({ titulo, contato: CONTATO_SENTINELA }, dono.id);
    const doacao = await sistema.inserirAnuncio(
      { titulo: 'Filhotes para doação', tipo: 'doacao', contato: CONTATO_SENTINELA },
      dono.id,
    );
    // 02:30 em UTC: em Brasília, ainda é o dia anterior.
    await sistema.gravarPedido(ana.id, perdido, `${diaHa(1)}T02:30:00.000Z`);
    await sistema.gravarPedido(bruno.id, perdido);
    await sistema.gravarPedido(null, perdido, new Date(Date.now() - 5 * 24 * HORA).toISOString());

    // Act: sem sessão, a web leva a Entrar e volta.
    await page.goto(caminhoDeQuemPediu(perdido));
    await entrarComASenha(page, dono.email);
    await expect(page).toHaveURL(noCaminho(caminhoDeQuemPediu(perdido)));

    // Assert: CA-91, primeiro nome e data, do mais recente ao mais antigo. CA-93: o alerta junto da lista.
    await expect(principal(page)).toContainText(TEXTO.quemPediu);
    const pedidos = principal(page).getByRole('listitem');
    await expect(pedidos).toHaveCount(3);
    await expect(pedidos.nth(0)).toContainText('Bruno');
    await expect(pedidos.nth(1)).toContainText('Ana');
    await expect(pedidos.nth(1)).toContainText(dataPorExtenso(diaHa(2)));
    await expect(pedidos.nth(2)).toContainText(TEXTO.contaExcluida);
    for (const trecho of ['Lima', 'Paula', 'Souza', ana.email, bruno.email]) {
      await expect(principal(page)).not.toContainText(trecho);
    }
    await expect(principal(page)).toContainText(ALERTA.perdido.aoAnunciante);

    // CA-92: "Meus anúncios" mostra a quantidade de cada um e leva à página.
    await page.goto(CAMINHO_DOS_MEUS_ANUNCIOS);
    await expect(item(page, 'Filhotes para doação').getByRole('link', { name: TEXTO.quantidade(0) })).toBeVisible();
    await item(page, titulo).getByRole('link', { name: TEXTO.quantidade(3) }).click();
    await expect(page).toHaveURL(noCaminho(caminhoDeQuemPediu(perdido)));

    // CA-92: o mesmo em "Este anúncio é seu".
    await page.goto(`/anuncios/${perdido}`);
    await expect(principal(page)).toContainText(TEXTO.seuAnuncio);
    await expect(principal(page)).not.toContainText(TEXTO.aindaNaoDisponivel);
    await principal(page).getByRole('link', { name: TEXTO.quantidade(3) }).click();
    await expect(page).toHaveURL(noCaminho(caminhoDeQuemPediu(perdido)));

    // CA-91: sem pedidos, a página diz isso.
    await page.goto(caminhoDeQuemPediu(doacao));
    await expect(principal(page)).toContainText(TEXTO.semPedidos);
    await expect(principal(page).getByRole('listitem')).toHaveCount(0);
  },
);
