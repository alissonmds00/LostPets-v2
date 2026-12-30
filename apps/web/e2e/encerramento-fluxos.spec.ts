// Os três fluxos críticos de "Gerir anúncio", com o sistema inteiro no ar. O nome do arquivo termina em
// `fluxos.spec.ts` para rodar também no projeto de desktop.
// Para ativar um fluxo, confira `suporte/encerramento.ts` e troque `test.skip(titulo, pendente(...), corpo)` por
// `test(titulo, corpo)`.
import { expect, test, type Page } from '@playwright/test';
import { SENHA } from './suporte/autenticacao.js';
import {
  acao,
  CAMINHO_DOS_MEUS_ANUNCIOS,
  caminhoDeEncerrar,
  EDITAR,
  ENCERRAR,
  item,
  marcarDesfecho,
  principal,
  radioDoDesfecho,
  sistemaDeEncerramento,
  TEXTO,
} from './suporte/encerramento.js';
import { dataPorExtenso, diaHa } from './suporte/sistema.js';

/** Recebe o motivo literal, para a busca textual achar cada CA pendente. */
const pendente = (...motivos: string[]) => ({
  annotation: motivos.map((description) => ({ type: 'skip', description })),
});

/** Com a página em Entrar, que é para onde a tela protegida levou. */
async function entrarComASenha(page: Page, email: string) {
  await expect(page).toHaveURL(/\/entrar/);
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(SENHA);
  await acao(page, 'Entrar com a senha').click();
}

const noCaminho = (caminho: string) => (url: URL) => url.pathname === caminho;

test.skip(
  'CA-78 CA-79 CA-81 CA-84 encerrar pelo próprio anúncio, ver a confirmação e o anúncio fora da lista pública',
  pendente('pendente: CA-78', 'pendente: CA-79', 'pendente: CA-81', 'pendente: CA-84'),
  async ({ page }) => {
    test.setTimeout(90_000);
    // Arrange: quem aceitou só a versão anterior dos termos e não entrou.
    const sistema = await sistemaDeEncerramento();
    const conta = await sistema.gravarConta({ senha: SENHA });
    await sistema.gravarAceiteAnterior(conta.id);
    const titulo = 'Sumiu o Thor no Rio Vermelho';
    const id = await sistema.inserirAnuncio({ titulo }, conta.id);
    await sistema.inserirAnuncio({ titulo: 'Gata encontrada na Barra', tipo: 'encontrado' });

    // CA-81: a web leva a Entrar e aos termos, e volta.
    await page.goto(caminhoDeEncerrar(id));
    await entrarComASenha(page, conta.email);
    await expect(page).toHaveURL(/\/termos/);
    await acao(page, 'Aceito e tenho 18 anos ou mais').click();
    await expect(page).toHaveURL(noCaminho(caminhoDeEncerrar(id)));

    // CA-78: do bloco "Este anúncio é seu" a "Meus anúncios".
    await page.goto(`/anuncios/${id}`);
    await expect(principal(page)).toContainText('Este anúncio é seu');
    await acao(page, TEXTO.verMeusAnuncios).click();
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));
    await expect(item(page, titulo)).toBeVisible();
    await page.goBack();

    // Act: o primeiro dos 3 toques.
    await acao(page, TEXTO.encerrar).click();

    // Assert: CA-84, a pergunta, só os desfechos de Perdido, nenhum marcado, e a consequência acima do botão.
    await expect(page).toHaveURL(noCaminho(caminhoDeEncerrar(id)));
    await expect(principal(page)).toContainText(TEXTO.pergunta);
    await expect(page.getByRole('radio')).toHaveCount(2);
    await expect(radioDoDesfecho(page, 'reencontrado')).not.toBeChecked();
    await expect(radioDoDesfecho(page, 'outro')).not.toBeChecked();
    const botao = acao(page, TEXTO.encerrar);
    for (const trecho of [TEXTO.naoDaParaDesfazer, TEXTO.vagaNaoVolta]) {
      const consequencia = await principal(page).getByText(trecho).boundingBox();
      expect(consequencia!.y).toBeLessThan((await botao.boundingBox())!.y);
    }

    // CA-84: sem escolha, aponta o erro e nada é enviado.
    const enviados: string[] = [];
    page.on('request', (pedido) => {
      if (pedido.method() !== 'GET') enviados.push(pedido.url());
    });
    await botao.click();
    await expect(principal(page)).toContainText(TEXTO.semEscolha);
    await expect(page).toHaveURL(noCaminho(caminhoDeEncerrar(id)));
    expect(enviados).toEqual([]);
    expect(await sistema.lerEncerramento(id)).toEqual({ estado: 'ativo', desfecho: null });

    // Os outros dois toques.
    await marcarDesfecho(page, 'reencontrado');
    await botao.click();

    // CA-84: a confirmação no alto e o item como Encerrado.
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));
    await expect(principal(page)).toContainText(TEXTO.confirmacao);
    await expect(item(page, titulo)).toContainText('Encerrado');
    await expect(item(page, titulo)).toContainText(TEXTO.desfechoEData('reencontrado', dataPorExtenso(diaHa(0))));
    expect(await sistema.lerEncerramento(id)).toEqual({ estado: 'encerrado', desfecho: 'reencontrado' });

    // CA-79: fora da lista e do detalhe, inclusive para o anunciante.
    await page.goto('/');
    await expect(principal(page).getByRole('heading', { name: 'Gata encontrada na Barra' })).toBeVisible();
    await expect(principal(page).getByRole('heading', { name: titulo })).toHaveCount(0);
    await page.goto(`/anuncios/${id}`);
    await expect(principal(page)).toContainText(TEXTO.indisponivel);
    await expect(principal(page)).not.toContainText(titulo);
  },
);

test(
  'CA-76 CA-77 CA-78 CA-81 achar um anúncio Em análise em "Meus anúncios" e abrir a edição',
  async ({ page }) => {
    test.setTimeout(90_000);
    // Arrange
    const sistema = await sistemaDeEncerramento();
    const conta = await sistema.gravarConta({ senha: SENHA, aceitouTermos: true });

    // CA-81: sem sessão, a web leva a Entrar e volta. CA-77: quem nunca publicou.
    await page.goto(CAMINHO_DOS_MEUS_ANUNCIOS);
    await entrarComASenha(page, conta.email);
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));
    await expect(principal(page)).toContainText(TEXTO.semAnuncios);
    await expect(principal(page).getByRole('link', { name: TEXTO.publicar })).toBeVisible();

    // Um em cada estado, há 5 dias e dentro do limite, do mais novo ao mais antigo.
    const gravar = (titulo: string, minutos: number, estado: 'ativo' | 'em_analise' | 'expirado' | 'suspenso') =>
      sistema.inserirAnuncio(
        {
          titulo,
          estado,
          publicadoEm: new Date(Date.now() - 5 * 86_400_000 - minutos * 60_000).toISOString(),
          // Sem contato, a edição não abre.
          contato: { nome: 'Marina', whatsapp: '71900000001' },
        },
        conta.id,
      );
    const ativo = await gravar('Thor na praça', 1, 'ativo');
    const emAnalise = await gravar('Mel no portão', 2, 'em_analise');
    const encerrado = await gravar('Bidu na feira', 3, 'ativo');
    const expirado = await gravar('Luna no telhado', 4, 'expirado');
    const suspenso = await gravar('Chico na janela', 5, 'suspenso');
    // 02:30 em UTC: em Brasília, ainda é o dia anterior.
    await sistema.encerrarPeloBanco(encerrado, 'outro', `${diaHa(1)}T02:30:00.000Z`);

    // CA-78: pela seção no topo do Perfil.
    await page.goto('/perfil');
    await expect(principal(page).getByRole('heading', { level: 2 }).first()).toHaveText('Meus anúncios');
    await acao(page, TEXTO.verMeusAnuncios).click();
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));

    // CA-76: estado por escrito, texto de apoio e só as ações que o estado permite.
    await expect(principal(page).getByRole('article')).toHaveCount(5);
    const casos = [
      { id: ativo, titulo: 'Thor na praça', textos: ['Ativo'], muda: true, abre: true },
      { id: emAnalise, titulo: 'Mel no portão', textos: ['Em análise', 'Ainda não aparece para ninguém'], muda: true, abre: false },
      { id: encerrado, titulo: 'Bidu na feira', textos: ['Encerrado', TEXTO.desfechoEData('outro', dataPorExtenso(diaHa(2)))], muda: false, abre: false },
      { id: expirado, titulo: 'Luna no telhado', textos: ['Expirado', 'Saiu do ar pelo prazo'], muda: false, abre: false },
      { id: suspenso, titulo: 'Chico na janela', textos: ['Suspenso', 'Retirado do ar pela administração'], muda: false, abre: false },
    ];
    for (const { id, titulo, textos, muda, abre } of casos) {
      const linha = item(page, titulo);
      for (const texto of ['Salvador', TEXTO.publicadoEm(dataPorExtenso(diaHa(5))), ...textos]) {
        await expect(linha).toContainText(texto);
      }
      // A foto principal e o tipo, desenhados sobre o cartaz.
      await expect(linha.locator('img')).toHaveCount(1);
      await expect(linha).toContainText(/perdido/i);
      await expect(linha.getByRole('link', { name: EDITAR })).toHaveCount(muda ? 1 : 0);
      await expect(linha.getByRole('link', { name: ENCERRAR })).toHaveCount(muda ? 1 : 0);
      await expect(linha.locator(`a[href="/anuncios/${id}"]`)).toHaveCount(abre ? 1 : 0);
    }

    // CA-76: o Ativo abre a página pública.
    await item(page, 'Thor na praça').locator(`a[href="/anuncios/${ativo}"]`).click();
    await expect(page).toHaveURL(noCaminho(`/anuncios/${ativo}`));

    // CA-78: pelo aviso de limite atingido.
    await page.goto('/publicar');
    await acao(page, TEXTO.verMeusAnuncios).click();
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));

    // Act e assert: a edição do Em análise.
    await item(page, 'Mel no portão').getByRole('link', { name: EDITAR }).click();
    await expect(page).toHaveURL(noCaminho(`/anuncios/${emAnalise}/editar`));
    await expect(acao(page, 'Salvar alterações')).toBeVisible();

    // Em análise não tem página pública: sair sem salvar e salvar voltam a "Meus anúncios".
    await acao(page, 'Sair sem salvar').click();
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));
    await item(page, 'Mel no portão').getByRole('link', { name: EDITAR }).click();
    await acao(page, 'Salvar alterações').click();
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));
    await expect(item(page, 'Mel no portão')).toContainText('Em análise');
  },
);

test.skip(
  'CA-82 CA-83 falhar ao encerrar, tentar de novo e concluir',
  pendente('pendente: CA-82', 'pendente: CA-83'),
  async ({ page, context }) => {
    test.setTimeout(90_000);
    // Arrange
    const sistema = await sistemaDeEncerramento();
    const conta = await sistema.gravarConta({ aceitouTermos: true });
    const perdido = await sistema.inserirAnuncio({ titulo: 'Thor na praça' }, conta.id);
    const doacao = await sistema.inserirAnuncio({ titulo: 'Filhotes para doação', tipo: 'doacao' }, conta.id);
    await sistema.entrarPeloBanco(context, conta.id);
    await page.goto(caminhoDeEncerrar(perdido));
    await marcarDesfecho(page, 'reencontrado');

    // Act: a API está fora.
    await sistema.simularApi('fora');
    await acao(page, TEXTO.encerrar).click();

    // Assert: CA-83, a escolha continua na tela e o botão passa a "Tentar de novo".
    await expect(acao(page, TEXTO.tentarDeNovo)).toBeVisible();
    await expect(radioDoDesfecho(page, 'reencontrado')).toBeChecked();
    expect(await sistema.lerEncerramento(perdido)).toEqual({ estado: 'ativo', desfecho: null });

    // Act: a API volta.
    await sistema.simularApi('normal');
    await acao(page, TEXTO.tentarDeNovo).click();

    // Assert
    await expect(page).toHaveURL(noCaminho(CAMINHO_DOS_MEUS_ANUNCIOS));
    await expect(item(page, 'Thor na praça')).toContainText('Encerrado');
    expect(await sistema.lerEncerramento(perdido)).toEqual({ estado: 'encerrado', desfecho: 'reencontrado' });

    // CA-82: outro aparelho encerrou primeiro, com outro desfecho; a tela mostra o que está gravado.
    await page.goto(caminhoDeEncerrar(doacao));
    await marcarDesfecho(page, 'adotado');
    await sistema.encerrarPeloBanco(doacao, 'outro');
    await acao(page, TEXTO.encerrar).click();
    await expect(principal(page)).toContainText(TEXTO.jaEncerrado);
    await expect(principal(page)).toContainText(TEXTO.desfechoEData('outro', dataPorExtenso(diaHa(0))));
    expect(await sistema.lerEncerramento(doacao)).toEqual({ estado: 'encerrado', desfecho: 'outro' });
  },
);
