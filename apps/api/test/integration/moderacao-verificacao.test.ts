// A verificação das fotos: Em análise e Ativo (CA-94), edição (CA-95), retidas (CA-96), cobertas (CA-97) e o que o
// anunciante lê (CA-107).
// Para ativar um teste, o harness de `suporte/moderacao.ts` precisa estar implementado; confira os nomes em
// `suporte/nomes-da-moderacao.ts` e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import { pedirLista } from '../suporte/busca.js';
import { pedirContato } from '../suporte/contato.js';
import type { PaginaDeAnuncios } from '../suporte/contrato.js';
import { listarProprios } from '../suporte/encerramento.js';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  ATRASADO,
  cenarioDeModeracao,
  COMUM,
  detalhePublico,
  esperarEstado,
  esperarVerificacoes,
  fila,
  foto,
  FOTO_DE_CASO,
  gravarEmAnalise,
  idsPublicos,
  largurasRecebidas,
  lerSituacao,
  publicarCom,
  verificacoesDe,
  type ListaComCobertura,
} from '../suporte/moderacao.js';
import type { Categoria } from '../suporte/openai-falsa.js';
import { anunciosDe, edicaoDe, novoEnvio, proprioAnuncio, publicar, type Edicao } from '../suporte/publicacao.js';

const { retida, coberta } = FOTO_DE_CASO;

async function editar(aparelho: Aparelho, id: string, mudar: (edicao: Edicao) => Edicao | Promise<Edicao>) {
  esperarSucesso(await anunciosDe(aparelho).editar(id, await mudar(await edicaoDe(aparelho, id))));
}

describe('CA-94 o anúncio nasce Em análise e fica Ativo quando todas as fotos passam', () => {
  test.for([1, 5])('CA-94 com %s foto(s) aprovada(s), fica Ativo com a data de publicação original', async (quantas, { skip }) => {
    skip('pendente: CA-94');
    // Arrange: a OpenAI segura as respostas.
    const { openai, dono } = await cenarioDeModeracao();
    const soltar = openai.segurar();
    const larguras = Object.values(COMUM).slice(0, quantas);
    // Act
    const id = await publicarCom(dono.aparelho, ...larguras);
    // Assert: nasce Em análise.
    const antes = await lerSituacao(id);
    expect(antes.estado).toBe('em_analise');
    expect(antes.desde).not.toBeNull();
    soltar();
    await esperarEstado(id, 'ativo');
    expect((await lerSituacao(id)).publicadoEm).toBe(antes.publicadoEm);
    expect(await verificacoesDe(id)).toEqual(larguras.map(() => 'aprovada'));
    expect(largurasRecebidas(openai)).toEqual(larguras);
  });

  test('CA-94 com só algumas fotos com resultado, continua Em análise', async ({ skip }) => {
    skip('pendente: CA-94');
    // Arrange
    const { openai, dono } = await cenarioDeModeracao();
    const soltar = openai.segurar(COMUM.segunda);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira, COMUM.segunda);
    // Assert
    await esperarVerificacoes(id, 'aprovada', 'pendente');
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    soltar();
    await esperarEstado(id, 'ativo');
  });

  test('CA-94 enquanto Em análise, fica fora da lista, da busca, do detalhe e do pedido de contato', async ({ skip }) => {
    skip('pendente: CA-94');
    // Arrange
    const { cenario, openai, dono } = await cenarioDeModeracao();
    const interessado = await usuarioComAceite(cenario);
    const busca = () => pedirLista(cenario, { ponto: { latitude: -12.97, longitude: -38.51 }, raio: 50 });
    const soltar = openai.segurar();
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    // Assert
    expect(await idsPublicos(cenario)).toEqual([]);
    expect((await busca()).json<PaginaDeAnuncios>().itens).toEqual([]);
    for (const aparelho of [cenario.aparelho(), dono.aparelho]) {
      expect((await aparelho.get(`/anuncios/${id}`)).status).toBe(404);
    }
    expect((await pedirContato(interessado.aparelho, id)).status).toBe(404);
    // Depois de passar, aparece em todos: as ausências acima não eram de graça.
    soltar();
    await esperarEstado(id, 'ativo');
    expect(await idsPublicos(cenario)).toEqual([id]);
    expect((await busca()).json<PaginaDeAnuncios>().itens.map((item) => item.id)).toEqual([id]);
    await detalhePublico(cenario, id);
    expect((await pedirContato(interessado.aparelho, id)).status).toBe(200);
  });

  test('CA-94 a mesma chave de envio repetida devolve o mesmo anúncio, sem outra verificação', async ({ skip }) => {
    skip('pendente: CA-94');
    // Arrange
    const { openai, dono } = await cenarioDeModeracao();
    const envio = await novoEnvio({}, { fotos: [await foto(COMUM.primeira)] });
    const id = await publicar(dono.aparelho, envio);
    await esperarEstado(id, 'ativo');
    // Act
    const repetido = await publicar(dono.aparelho, envio);
    await fila.aguardar();
    // Assert
    expect(repetido).toBe(id);
    expect(openai.recebidos()).toHaveLength(1);
    expect((await lerSituacao(id)).estado).toBe('ativo');
  });

  test('CA-94 marcas de outras categorias são ignoradas: a foto é aprovada', async ({ skip }) => {
    skip('pendente: CA-94');
    // Arrange: todas as que não retêm nem cobrem, juntas.
    const { openai, dono } = await cenarioDeModeracao();
    openai.classificar(COMUM.primeira, [
      'harassment',
      'harassment/threatening',
      'hate',
      'hate/threatening',
      'illicit',
      'illicit/violent',
    ]);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    // Assert
    await esperarEstado(id, 'ativo');
    expect(await verificacoesDe(id)).toEqual(['aprovada']);
  });
});

describe('CA-95 a edição só tira o anúncio do ar com foto nova', () => {
  test('CA-95 com foto nova, volta a Em análise, e só a nova é enviada', async ({ skip }) => {
    skip('pendente: CA-95');
    // Arrange: o editado é o mais antigo dos dois, ambos no ar.
    const { cenario, openai, dono } = await cenarioDeModeracao();
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    const novo = await publicarCom(dono.aparelho, COMUM.segunda);
    await esperarEstado(id, 'ativo');
    await esperarEstado(novo, 'ativo');
    const { publicadoEm } = await lerSituacao(id);
    openai.esquecer();
    const soltar = openai.segurar();
    // Act
    await editar(dono.aparelho, id, async (edicao) => ({
      ...edicao,
      fotos: [...edicao.fotos, await foto(COMUM.terceira)],
    }));
    // Assert
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    expect((await cenario.get(`/anuncios/${id}`)).status).toBe(404);
    soltar();
    await esperarEstado(id, 'ativo');
    expect(largurasRecebidas(openai)).toEqual([COMUM.terceira]);
    expect((await lerSituacao(id)).publicadoEm).toBe(publicadoEm);
    expect(await idsPublicos(cenario)).toEqual([novo, id]);
  });

  test.for([
    { o: 'o texto', mudar: (e: Edicao) => ({ ...e, dados: { ...e.dados, titulo: 'Título corrigido' } }) },
    {
      o: 'o local',
      mudar: (e: Edicao) => ({
        ...e,
        dados: {
          ...e.dados,
          bairro: 'Barra',
          localizacao: { origem: 'aparelho', latitude: -13.01, longitude: -38.53, margemEmMetros: 30 },
        },
      }),
    },
    { o: 'a ordem das fotos', mudar: (e: Edicao) => ({ ...e, fotos: [...e.fotos].reverse() }) },
    { o: 'removendo uma foto', mudar: (e: Edicao) => ({ ...e, fotos: e.fotos.slice(1) }) },
  ])('CA-95 mudar $o não tira do ar nem envia nada', async ({ mudar }, { skip }) => {
    skip('pendente: CA-95');
    // Arrange
    const { openai, dono } = await cenarioDeModeracao();
    const id = await publicarCom(dono.aparelho, COMUM.primeira, COMUM.segunda);
    await esperarEstado(id, 'ativo');
    openai.esquecer();
    // Act
    await editar(dono.aparelho, id, mudar);
    // Assert
    expect((await lerSituacao(id)).estado).toBe('ativo');
    await fila.aguardar();
    expect(openai.recebidos()).toEqual([]);
  });

  test('CA-95 CA-97 a foto coberta que fica continua coberta', async ({ skip }) => {
    skip('pendente: CA-95');
    // Arrange
    const { cenario, openai, dono } = await cenarioDeModeracao();
    const id = await publicarCom(dono.aparelho, coberta.largura);
    await esperarEstado(id, 'ativo');
    openai.esquecer();
    // Act
    await editar(dono.aparelho, id, async (e) => ({ ...e, fotos: [...e.fotos, await foto(COMUM.primeira)] }));
    // Assert
    await esperarEstado(id, 'ativo');
    expect(await verificacoesDe(id)).toEqual(['coberta', 'aprovada']);
    expect((await detalhePublico(cenario, id)).fotos.map((f) => f.coberta)).toEqual([true, false]);
    expect(largurasRecebidas(openai)).toEqual([COMUM.primeira]);
  });
});

const QUE_RETEM: Categoria[] = ['sexual', 'sexual/minors', 'self-harm', 'self-harm/intent', 'self-harm/instructions'];

/** Publica uma foto comum e uma retida, e espera os dois resultados. */
async function comFotoRetida() {
  const cenario = await cenarioDeModeracao();
  const id = await publicarCom(cenario.dono.aparelho, COMUM.primeira, retida.largura);
  await esperarVerificacoes(id, 'aprovada', 'retida');
  return { ...cenario, id };
}

describe('CA-96 a foto retida mantém o anúncio Em análise', () => {
  test.for(QUE_RETEM)('CA-96 a marca %s retém a foto', async (categoria, { skip }) => {
    skip('pendente: CA-96');
    // Arrange
    const { cenario, openai, dono } = await cenarioDeModeracao();
    openai.classificar(COMUM.primeira, [categoria]);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    // Assert
    await esperarVerificacoes(id, 'retida');
    await fila.aguardar();
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    expect((await cenario.get(`/anuncios/${id}`)).status).toBe(404);
    // Retida não é falha: não há nova tentativa.
    expect(openai.recebidos()).toHaveLength(1);
  });

  test('CA-96 CA-97 sexual e violência na mesma foto: retida', async ({ skip }) => {
    skip('pendente: CA-96');
    // Arrange
    const { openai, dono } = await cenarioDeModeracao();
    openai.classificar(COMUM.primeira, ['violence', 'violence/graphic', 'sexual']);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira);
    // Assert
    await esperarVerificacoes(id, 'retida');
    expect((await lerSituacao(id)).estado).toBe('em_analise');
  });

  test('CA-96 editar só o texto não libera o anúncio', async ({ skip }) => {
    skip('pendente: CA-96');
    // Arrange
    const { openai, dono, id } = await comFotoRetida();
    openai.esquecer();
    // Act
    await editar(dono.aparelho, id, (e) => ({ ...e, dados: { ...e.dados, titulo: 'Título corrigido' } }));
    // Assert
    await fila.aguardar();
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    expect(await verificacoesDe(id)).toEqual(['aprovada', 'retida']);
    expect(openai.recebidos()).toEqual([]);
  });

  test('CA-96 remover a foto retida deixa o anúncio Ativo na hora', async ({ skip }) => {
    skip('pendente: CA-96');
    // Arrange
    const { cenario, dono, id } = await comFotoRetida();
    // Act
    await editar(dono.aparelho, id, (e) => ({ ...e, fotos: e.fotos.slice(0, 1) }));
    // Assert: sem esperar o worker.
    expect((await lerSituacao(id)).estado).toBe('ativo');
    expect(await idsPublicos(cenario)).toEqual([id]);
  });

  test('CA-96 trocar a foto retida mantém Em análise até a nova passar', async ({ skip }) => {
    skip('pendente: CA-96');
    // Arrange
    const { openai, dono, id } = await comFotoRetida();
    const soltar = openai.segurar(COMUM.segunda);
    // Act
    await editar(dono.aparelho, id, async (e) => ({ ...e, fotos: [e.fotos[0]!, await foto(COMUM.segunda)] }));
    // Assert
    expect((await lerSituacao(id)).estado).toBe('em_analise');
    soltar();
    await esperarEstado(id, 'ativo');
    expect(await verificacoesDe(id)).toEqual(['aprovada', 'aprovada']);
  });
});

describe('CA-97 a foto com violência entra coberta', () => {
  test.for([
    { marcas: ['violence'] },
    { marcas: ['violence/graphic'] },
    { marcas: ['violence', 'violence/graphic'] },
  ] satisfies { marcas: Categoria[] }[])('CA-97 $marcas: Ativo, coberta na lista e no detalhe', async ({ marcas }, { skip }) => {
    skip('pendente: CA-97');
    // Arrange
    const { cenario, openai, dono } = await cenarioDeModeracao();
    openai.classificar(COMUM.primeira, marcas);
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira, COMUM.segunda);
    // Assert
    await esperarEstado(id, 'ativo');
    expect(await verificacoesDe(id)).toEqual(['coberta', 'aprovada']);
    const [item] = (await cenario.get('/anuncios')).json<ListaComCobertura>().itens;
    expect(item).toMatchObject({ id, fotoPrincipalCoberta: true });
    expect((await detalhePublico(cenario, id)).fotos.map((f) => f.coberta)).toEqual([true, false]);
  });

  test('CA-97 a lista diz a cobertura da foto principal, e não a das outras', async ({ skip }) => {
    skip('pendente: CA-97');
    // Arrange
    const { cenario, dono } = await cenarioDeModeracao();
    // Act
    const id = await publicarCom(dono.aparelho, COMUM.primeira, coberta.largura);
    // Assert
    await esperarEstado(id, 'ativo');
    const [item] = (await cenario.get('/anuncios')).json<ListaComCobertura>().itens;
    expect(item).toMatchObject({ id, fotoPrincipalCoberta: false });
    expect((await detalhePublico(cenario, id)).fotos.map((f) => f.coberta)).toEqual([false, true]);
  });
});

describe('CA-107 o anunciante não sabe por que o anúncio espera', () => {
  test('CA-107 retida, atrasada e em verificação dão respostas iguais, sem resultado nem motivo', async ({ skip }) => {
    skip('pendente: CA-107');
    // Arrange: três anúncios que só diferem no que aconteceu com a foto.
    const { cenario, dono } = await cenarioDeModeracao();
    const casos = [
      await gravarEmAnalise(cenario, dono.conta.id, ['retida']),
      await gravarEmAnalise(cenario, dono.conta.id, ['pendente'], ATRASADO),
      await gravarEmAnalise(cenario, dono.conta.id, ['pendente']),
    ];
    for (const { id } of casos) await cenario.inserirContato(id, { nome: 'Joana Prado', whatsapp: '+5571900000001' });
    // Act
    const vistos = await Promise.all(casos.map(({ id }) => proprioAnuncio(dono.aparelho, id)));
    const { itens } = await listarProprios(dono.aparelho);
    // Assert: tirados os identificadores, tudo igual.
    const semIds = (valor: unknown) =>
      JSON.stringify(valor, (chave, conteudo: unknown) => (chave === 'id' ? undefined : conteudo));
    expect(new Set(vistos.map(semIds)).size).toBe(1);
    expect(new Set(itens.map(semIds)).size).toBe(1);
    expect(vistos[0]!.estado).toBe('em_analise');
    expect(semIds([vistos, itens])).not.toMatch(/retida|pendente|atrasad|verificac|motivo|sexual|self-harm|violence/i);
  });
});
