// Editar o próprio anúncio (CA-47) e quem não pode editar (CA-48).
import { FOTO_NOVA, PARTE_DAS_FOTOS, PARTE_DOS_DADOS, type PaginaDeAnuncios } from '@lost-pets/contracts';
import { describe, expect, test } from 'vitest';
import { diaEmSaoPaulo, type Estado, type Resposta } from '../suporte/ambiente.js';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import { gravarVerificacoes } from '../suporte/moderacao.js';
import {
  anunciosDe,
  aprovar,
  cenarioDePublicacao,
  edicaoDe,
  esperarCamposRecusados,
  fotoValida,
  imagem,
  inspecionarImagem,
  novoEnvio,
  proprioAnuncio,
  publicadoHaDias,
  publicar,
  publicarAtivo,
  somarDias,
  umAnoAntes,
  type CenarioDePublicacao,
  type CorpoDeRecusa,
  type Edicao,
} from '../suporte/publicacao.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';

/** Um anúncio completo no banco, com contato, que o dono consegue abrir e editar. */
async function anuncioGravado(cenario: CenarioDePublicacao, contaId: string, estado: Estado = 'ativo') {
  const id = await cenario.inserirAnuncioDe(contaId, publicadoHaDias(1, { estado }));
  await cenario.inserirContato(id, { nome: 'Joana Prado', whatsapp: '+5571900000001' });
  return id;
}

/** Uma edição montada sem ler o anúncio, para quem não pode lê-lo. */
async function edicaoQualquer(): Promise<Edicao> {
  const { dados, fotos } = await novoEnvio({ titulo: 'Título que não pode entrar' });
  return { dados, fotos };
}

async function editar(aparelho: Aparelho, id: string, dados: Record<string, unknown>) {
  return anunciosDe(aparelho).editar(id, await edicaoDe(aparelho, id, dados));
}

describe('CA-47 o anunciante edita o próprio anúncio', () => {
  test.for(['ativo', 'em_analise'] as const)('CA-47 ver e editar um anúncio %s', async (estado) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const id = await anuncioGravado(cenario, conta.id, estado);
    // Com todas as fotos aprovadas, a edição o poria no ar (CA-96).
    if (estado === 'em_analise') await gravarVerificacoes(id, ['retida']);
    // Act
    const visto = await proprioAnuncio(aparelho, id);
    const resposta = await editar(aparelho, id, { titulo: 'Título corrigido' });
    // Assert
    expect(visto).toMatchObject({ id, podeEditar: true, contato: { whatsapp: '+5571900000001' } });
    esperarSucesso(resposta);
    expect(await cenario.lerAnuncios()).toMatchObject([{ id, estado, titulo: 'Título corrigido' }]);
  });

  test('CA-47 a mudança vale na visita seguinte, sem mexer em tipo, data e posição', async () => {
    // Arrange: o anúncio editado é o mais antigo dos dois.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const antigo = await publicarAtivo(cenario, aparelho);
    const novo = await publicarAtivo(cenario, aparelho);
    const antes = (await cenario.get(`/anuncios/${antigo}`)).json<{ publicadoEm: string }>();
    // Act: tentar mudar o tipo não tem efeito.
    const resposta = await editar(aparelho, antigo, {
      titulo: 'Título corrigido',
      descricao: 'Descrição corrigida pelo anunciante.',
      tipo: 'doacao',
      publicadoEm: new Date().toISOString(),
    });
    // Assert
    esperarSucesso(resposta);
    expect((await cenario.get(`/anuncios/${antigo}`)).json()).toMatchObject({
      titulo: 'Título corrigido',
      descricao: 'Descrição corrigida pelo anunciante.',
      tipo: 'perdido',
      publicadoEm: antes.publicadoEm,
    });
    const lista = (await cenario.get('/anuncios')).json<PaginaDeAnuncios>();
    expect(lista.itens.map((item) => item.id)).toEqual([novo, antigo]);
  });

  test('CA-47 CA-40 editar não conta no limite', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const id = await anuncioGravado(cenario, conta.id);
    for (let i = 0; i < 3; i++) await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1));
    // Act
    for (const titulo of ['Primeira edição', 'Segunda edição', 'Terceira edição']) {
      esperarSucesso(await editar(aparelho, id, { titulo }));
    }
    // Assert: a quinta publicação ainda cabe.
    esperarSucesso(await anunciosDe(aparelho).publicar(await novoEnvio()));
  });

  test('CA-47 com o limite atingido, o anúncio continua editável', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const id = await anuncioGravado(cenario, conta.id);
    for (let i = 0; i < 4; i++) await cenario.inserirAnuncioDe(conta.id, publicadoHaDias(1));
    // Act
    const resposta = await editar(aparelho, id, { titulo: 'Título corrigido' });
    // Assert
    esperarSucesso(resposta);
  });

  test('CA-47 as fotos podem ser trocadas, removidas e reordenadas', async () => {
    // Arrange: a largura identifica cada foto.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const fotos = await Promise.all([100, 200, 300].map((largura) => imagem({ largura, altura: 100 })));
    const id = await publicarAtivo(cenario, aparelho, await novoEnvio({}, { fotos }));
    const { publicadoEm, fotos: [primeira, , terceira] } = await proprioAnuncio(aparelho, id);
    const chavesAntigas = (await cenario.lerFotos(id)).map((foto) => foto.chave);
    const edicao = await edicaoDe(aparelho, id);
    // Act: a terceira vira principal, a segunda sai e entra uma nova.
    const resposta = await anunciosDe(aparelho).editar(id, {
      ...edicao,
      fotos: [terceira!.id, await imagem({ largura: 400, altura: 100 }), primeira!.id],
    });
    // Assert: fora do ar até a foto nova passar.
    esperarSucesso(resposta);
    expect(await cenario.lerAnuncios()).toMatchObject([{ estado: 'em_analise' }]);
    expect((await cenario.get(`/anuncios/${id}`)).status).toBe(404);
    await aprovar(id);
    const gravadas = await cenario.lerFotos(id);
    const publico = (await cenario.get(`/anuncios/${id}`)).json<{ publicadoEm: string; fotos: unknown[] }>();
    expect(publico).toMatchObject({ publicadoEm });
    expect(publico.fotos).toHaveLength(3);
    const larguras = await Promise.all(
      gravadas.map(async (foto) => (await inspecionarImagem(await cenario.baixarArquivo(foto.chave))).largura),
    );
    expect(larguras).toEqual([300, 400, 100]);
    // A removida deixa de estar disponível no armazenamento.
    const arquivos = await cenario.listarArquivos();
    expect(arquivos).toEqual(gravadas.map((foto) => foto.chave).sort());
    expect(arquivos).not.toContain(chavesAntigas[1]);
  });

  test('CA-47 citar a foto de outro anúncio é recusado, sem efeito', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const outro = await publicar(aparelho);
    const alheia = (await proprioAnuncio(aparelho, outro)).fotos[0]!.id;
    const edicao = await edicaoDe(aparelho, id);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, { ...edicao, fotos: [alheia] });
    // Assert
    esperarCamposRecusados(resposta, 'fotos');
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await cenario.listarArquivos()).toHaveLength(2);
  });

  test('CA-47 em duas edições ao mesmo tempo, a que cita uma foto já removida é recusada, sem efeito', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho, await novoEnvio({}, { fotos: [await fotoValida(), await fotoValida()] }));
    const edicao = await edicaoDe(aparelho, id);
    const [primeira, segunda] = edicao.fotos as [string, string];
    const [ficou] = await cenario.lerFotos(id);
    const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'ativo');
    // Act: as duas já passaram pela primeira conferência quando ficam presas na linha, e a que remove chegou antes.
    const pedidos: Promise<Resposta>[] = [];
    try {
      pedidos.push(anunciosDe(aparelho).editar(id, { ...edicao, fotos: [primeira] }));
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
      pedidos.push(anunciosDe(aparelho).editar(id, { ...edicao, fotos: [segunda, await fotoValida(), primeira] }));
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(2);
    } finally {
      await confirmar();
    }
    const [remocao, atrasada] = await Promise.all(pedidos);
    // Assert: a que ficou continua no armazenamento, e a nova da recusada não sobra.
    esperarSucesso(remocao!);
    esperarCamposRecusados(atrasada!, 'fotos');
    expect(await cenario.lerFotos(id)).toEqual([ficou]);
    expect(await cenario.listarArquivos()).toEqual([ficou!.chave]);
  });

  test('CA-47 sem a confirmação do banco, nenhuma foto é apagada, e repetir deixa o anúncio inteiro', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho, await novoEnvio({}, { fotos: [await fotoValida(), await fotoValida()] }));
    const [removida] = await cenario.lerFotos(id);
    const atual = await edicaoDe(aparelho, id);
    const edicao = { ...atual, fotos: [await fotoValida(), atual.fotos[1]!] };
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Resposta;
    try {
      resposta = await anunciosDe(aparelho).editar(id, edicao);
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert: a removida, as que ficaram e a nova.
    expect(resposta.status).toBe(503);
    expect(await cenario.listarArquivos()).toHaveLength(3);
    expect(await cenario.listarArquivos()).toContain(removida!.chave);
    esperarSucesso(await anunciosDe(aparelho).editar(id, edicao));
    const gravadas = await cenario.lerFotos(id);
    expect(gravadas).toHaveLength(2);
    expect(await cenario.listarArquivos()).toEqual(expect.arrayContaining(gravadas.map((foto) => foto.chave)));
  });

  test.for([
    { caso: 'uma foto repetida', lista: (id: string) => [id, id], arquivos: 0 },
    { caso: 'mais fotos novas que arquivos', lista: (id: string) => [id, FOTO_NOVA], arquivos: 0 },
    { caso: 'menos fotos novas que arquivos', lista: (id: string) => [id, FOTO_NOVA], arquivos: 2 },
  ])('CA-47 citar $caso é recusado, sem efeito', async ({ lista, arquivos }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const { dados, fotos } = await edicaoDe(aparelho, id);
    const antes = await cenario.despejarAnuncios();
    // Act: a lista vai à mão, porque `editar` a monta sempre certa.
    const formulario = new FormData();
    formulario.append(PARTE_DOS_DADOS, JSON.stringify({ ...dados, fotos: lista(fotos[0] as string) }));
    for (let i = 0; i < arquivos; i++) {
      formulario.append(PARTE_DAS_FOTOS, new Blob([Buffer.from((await fotoValida()).bytes)]), 'foto.jpg');
    }
    const resposta = await aparelho.enviarFormulario('PUT', `/conta/anuncios/${id}`, formulario);
    // Assert
    esperarCamposRecusados(resposta, 'fotos');
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await cenario.listarArquivos()).toHaveLength(1);
  });

  test('CA-47 CA-44 a recusa de uma foto nova diz o lugar dela na ordem final', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id);
    const ruim = { nome: 'foto.jpg', tipoDeclarado: 'image/jpeg', bytes: new TextEncoder().encode('não é imagem') };
    // Act: é o segundo arquivo e a terceira foto.
    const resposta = await anunciosDe(aparelho).editar(id, { ...edicao, fotos: [await fotoValida(), ...edicao.fotos, ruim] });
    // Assert
    expect(resposta.status).toBe(400);
    expect(resposta.json()).toMatchObject({ codigo: 'foto_recusada', foto: { numero: 3, motivo: 'formato' } });
    expect(await cenario.listarArquivos()).toHaveLength(1);
  });

  test('CA-47 sem localização nova, o ponto fica; com uma, muda para o aproximado dela', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const inicial = await cenario.lerPonto(id);
    // Act
    esperarSucesso(await editar(aparelho, id, { bairro: 'Barra' }));
    const semLocalizacao = await cenario.lerPonto(id);
    esperarSucesso(
      await editar(aparelho, id, {
        localizacao: { origem: 'aparelho', latitude: -23.5505199, longitude: -46.6333094, margemEmMetros: 40 },
        cidade: 'São Paulo',
        uf: 'SP',
      }),
    );
    const comLocalizacao = await cenario.lerPonto(id);
    // Assert
    expect(semLocalizacao).toEqual(inicial);
    expect(comLocalizacao.latitude).toBeCloseTo(-23.55, 1);
    expect(comLocalizacao.longitude).toBeCloseTo(-46.63, 1);
    expect(comLocalizacao.latitude).not.toBe(-23.5505199);
  });

  // Na edição, o intervalo é o do dia em que o anúncio foi publicado.
  const DATAS = [
    { caso: 'no dia da publicação', aceita: true, de: (dia: string) => dia },
    { caso: 'no dia seguinte à publicação', aceita: false, de: (dia: string) => somarDias(dia, 1) },
    { caso: 'um ano antes da publicação', aceita: true, de: (dia: string) => umAnoAntes(dia) },
    { caso: 'um ano e um dia antes', aceita: false, de: (dia: string) => somarDias(umAnoAntes(dia), -1) },
  ];

  test.for(DATAS)('CA-47 CA-39 editar com a data do ocorrido $caso', async (caso) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const publicacao = publicadoHaDias(20);
    const id = await cenario.inserirAnuncioDe(conta.id, publicacao);
    await cenario.inserirContato(id, { nome: 'Joana Prado', whatsapp: '+5571900000001' });
    const dia = diaEmSaoPaulo(new Date(publicacao.publicadoEm!));
    // Act
    const resposta = await editar(aparelho, id, { dataDoOcorrido: caso.de(dia) });
    // Assert
    if (caso.aceita) esperarSucesso(resposta);
    else esperarCamposRecusados(resposta, 'dataDoOcorrido');
  });

  test('CA-47 CA-39 campo inválido na edição é recusado, sem efeito', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const antes = await cenario.despejarAnuncios();
    // Act
    const resposta = await editar(aparelho, id, { titulo: 'ab', cidade: 'Cidade Inventada' });
    // Assert
    esperarCamposRecusados(resposta, 'titulo', 'cidade');
    expect(await cenario.despejarAnuncios()).toBe(antes);
  });

  test('CA-47 campo opcional apagado fica vazio', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const opcionais = { nome: 'Thor', sexo: 'macho', porte: 'medio', cor: 'Caramelo', pontoDeReferencia: 'Perto da praça' };
    const id = await publicar(aparelho, await novoEnvio(opcionais));
    expect(await proprioAnuncio(aparelho, id)).toMatchObject(opcionais);
    // Act: três ausentes e dois em branco.
    const apagados = { nome: '', sexo: undefined, porte: undefined, cor: undefined, pontoDeReferencia: '  ' };
    esperarSucesso(await editar(aparelho, id, apagados));
    // Assert
    const visto = await proprioAnuncio(aparelho, id);
    for (const campo of Object.keys(opcionais)) expect(visto).not.toHaveProperty(campo);
  });

  test('CA-47 com a confirmação do banco perdida, a resposta não nega a edição, e repetir dá no mesmo', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id, { titulo: 'Título corrigido' });
    await cenario.perderRespostaDoCommit();
    // Act
    let resposta: Resposta;
    try {
      resposta = await anunciosDe(aparelho).editar(id, edicao);
    } finally {
      await cenario.restaurarBanco();
    }
    // Assert: aqui, o banco confirmou.
    expect(resposta.status).toBe(503);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('sem_confirmacao');
    const gravado = await cenario.despejarAnuncios();
    expect(gravado).toContain('Título corrigido');
    esperarSucesso(await anunciosDe(aparelho).editar(id, edicao));
    expect(await cenario.despejarAnuncios()).toBe(gravado);
  });

  test('CA-47 em duas edições ao mesmo tempo, vale a última, inteira', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const versoes = [
      { titulo: 'Versão A', descricao: 'Descrição da versão A.', bairro: 'Bairro A' },
      { titulo: 'Versão B', descricao: 'Descrição da versão B.', bairro: 'Bairro B' },
    ];
    const edicoes = await Promise.all(versoes.map((versao) => edicaoDe(aparelho, id, versao)));
    // Act
    const respostas = await Promise.all(edicoes.map((edicao) => anunciosDe(aparelho).editar(id, edicao)));
    // Assert: nunca uma mistura das duas.
    for (const resposta of respostas) esperarSucesso(resposta);
    const [gravado] = await cenario.lerAnuncios();
    const { titulo, descricao, bairro } = gravado!;
    expect(versoes).toContainEqual({ titulo, descricao, bairro });
  });
});

describe('CA-48 só o anunciante edita, e só Ativo ou Em análise', () => {
  test.for([
    { caso: 'outra conta', administrador: false },
    { caso: 'um administrador', administrador: true },
  ])('CA-48 $caso não vê nem edita o anúncio alheio', async ({ administrador }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const dono = await usuarioComAceite(cenario);
    const id = await publicar(dono.aparelho);
    const antes = await cenario.despejarAnuncios();
    const arquivos = await cenario.listarArquivos();
    const outro = await usuarioComAceite(cenario);
    if (administrador) await cenario.concederPapelDeAdministrador(outro.conta.id);
    // Act
    const vista = await anunciosDe(outro.aparelho).verOProprioAnuncio(id);
    const edicao = await anunciosDe(outro.aparelho).editar(id, await edicaoQualquer());
    // Assert
    expect(vista.status).toBe(403);
    expect(vista.texto).not.toContain('900000001');
    expect(edicao.status).toBe(403);
    expect(edicao.json<CorpoDeRecusa>().codigo).not.toBe('falta_aceite');
    expect(await cenario.despejarAnuncios()).toBe(antes);
    expect(await cenario.listarArquivos()).toEqual(arquivos);
  });

  test.for([ID_INEXISTENTE, 'nao-e-um-id'])('CA-48 o anúncio %s não existe: 404', async (id) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const vista = await anunciosDe(aparelho).verOProprioAnuncio(id);
    const edicao = await anunciosDe(aparelho).editar(id, await edicaoQualquer());
    // Assert
    expect(vista.status).toBe(404);
    expect(edicao.status).toBe(404);
  });

  test.for(['encerrado', 'expirado', 'suspenso'] as const)(
    'CA-48 o próprio anúncio %s é visto, mas não editado',
    async (estado) => {
      // Arrange
      const cenario = await cenarioDePublicacao();
      const { aparelho, conta } = await usuarioComAceite(cenario);
      const id = await anuncioGravado(cenario, conta.id, estado);
      await cenario.concederPapelDeAdministrador(conta.id);
      const antes = await cenario.despejarAnuncios();
      // Act
      const visto = await proprioAnuncio(aparelho, id);
      const resposta = await anunciosDe(aparelho).editar(id, await edicaoQualquer());
      // Assert
      expect(visto.podeEditar).toBe(false);
      expect(resposta.status).toBe(409);
      expect(await cenario.despejarAnuncios()).toBe(antes);
      expect(await cenario.listarArquivos()).toHaveLength(0);
    },
  );

  test('CA-48 o anúncio que sai do ar com a edição em curso não é editado', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const edicao = await edicaoDe(aparelho, id, { titulo: 'Título que não pode entrar' });
    const confirmar = await cenario.mudarEstadoSemConfirmar(id, 'suspenso');
    // Act: a edição já passou pela primeira conferência quando fica presa na linha.
    const pedido = anunciosDe(aparelho).editar(id, edicao);
    try {
      await expect.poll(() => cenario.contarConsultasBloqueadas()).toBe(1);
    } finally {
      await confirmar();
    }
    const resposta = await pedido;
    // Assert
    expect(resposta.status).toBe(409);
    expect(resposta.json<CorpoDeRecusa>().codigo).toBe('anuncio_nao_editavel');
    expect(await cenario.lerAnuncios()).toMatchObject([{ estado: 'suspenso', titulo: 'Sumiu o Thor no Rio Vermelho' }]);
  });

  test('CA-48 anúncio que ficou sem dono não é editado por ninguém', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const dono = await usuarioComAceite(cenario);
    const id = await anuncioGravado(cenario, dono.conta.id, 'encerrado');
    await cenario.apagarConta(dono.conta.id);
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, await edicaoQualquer());
    // Assert
    expect(resposta.status).toBe(403);
  });
});
