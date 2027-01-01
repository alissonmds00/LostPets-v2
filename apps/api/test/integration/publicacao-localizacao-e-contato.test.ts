// Localização aproximada (CA-42, CA-43) e contato (CA-46).
import { describe, expect, test } from 'vitest';
import { CONTATO_SENTINELA } from '../suporte/ambiente.js';
import { esperarSucesso, usuarioComAceite, type Aparelho } from '../suporte/identidade.js';
import {
  anunciosDe,
  aprovar,
  cenarioDePublicacao,
  edicaoDe,
  esperarCamposRecusados,
  esperarNadaGravado,
  fotoValida,
  novoEnvio,
  PONTO_EXATO,
  proprioAnuncio,
  publicar,
  WHATSAPP,
  type CenarioDePublicacao,
} from '../suporte/publicacao.js';

const OUTRO_PONTO_EXATO = { origem: 'aparelho', latitude: -13.0093417, longitude: -38.5322769, margemEmMetros: 30 };

/** Os primeiros dígitos já denunciam o valor original: a grade de cerca de 1 km não os conserva. */
const COORDENADAS_EXATAS = ['12.9714', '38.5108', '13.0093', '38.5322'];

const TEXTOS = {
  titulo: 'Sumiu a Zulmira Sentinela',
  descricao: 'Descrição sentinela que não pode ir para o log.',
  pontoDeReferencia: 'Perto da barraca sentinela',
};

/** Distância aproximada em metros, suficiente para poucos quilômetros. */
function metrosEntre(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const norte = (a.latitude - b.latitude) * 111_320;
  const leste = (a.longitude - b.longitude) * 111_320 * Math.cos((a.latitude * Math.PI) / 180);
  return Math.hypot(norte, leste);
}

async function publicarEEditarComPontoExato(cenario: CenarioDePublicacao): Promise<string[]> {
  const { aparelho } = await usuarioComAceite(cenario);
  const envio = await novoEnvio({ ...TEXTOS, contato: CONTATO_SENTINELA });
  const publicado = await anunciosDe(aparelho).publicar(envio);
  esperarSucesso(publicado);
  const { id } = publicado.json<{ id: string }>();
  await aprovar(id);
  const editado = await anunciosDe(aparelho).editar(
    id,
    await edicaoDe(aparelho, id, { localizacao: OUTRO_PONTO_EXATO }),
  );
  esperarSucesso(editado);
  const publicas = [await cenario.get('/anuncios'), await cenario.get(`/anuncios/${id}`)];
  // No ar: sem isto, a ausência da coordenada não provaria nada.
  for (const { texto } of publicas) expect(texto).toContain(id);
  const vistas = [
    publicado,
    editado,
    await anunciosDe(aparelho).verOProprioAnuncio(id),
    ...publicas,
  ];
  return vistas.map((resposta) => resposta.texto);
}

describe('CA-42 o ponto exato não sobra em lugar algum', () => {
  test('CA-42 publicar grava um ponto a até cerca de 1 km, e não o original', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act: a coordenada chega sem arredondar.
    const id = await publicar(aparelho);
    // Assert
    const ponto = await cenario.lerPonto(id);
    expect(ponto.latitude).not.toBe(PONTO_EXATO.latitude);
    expect(ponto.longitude).not.toBe(PONTO_EXATO.longitude);
    expect(metrosEntre(ponto, PONTO_EXATO)).toBeLessThan(1_200);
  });

  test('CA-42 ao publicar e editar, o original não aparece no banco, em resposta nem em logs', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    const respostas = await publicarEEditarComPontoExato(cenario);
    // Assert
    const lugares = [await cenario.despejarAnuncios(), ...respostas, ...cenario.lerLogs()].join('\n');
    for (const original of COORDENADAS_EXATAS) expect(lugares).not.toContain(original);
    // Nem a resposta do próprio anúncio leva coordenada.
    for (const resposta of respostas) expect(resposta).not.toMatch(/latitude|longitude|localizacao/i);
  });

  test('CA-42 uma publicação recusada também não leva a coordenada para o log', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ titulo: 'ab' }));
    // Assert
    expect(resposta.status).toBe(400);
    for (const original of COORDENADAS_EXATAS) {
      expect(resposta.texto).not.toContain(original);
      expect(cenario.lerLogs().join('\n')).not.toContain(original);
    }
  });
});

const ACEITOS = [
  { caso: 'margem de 2 km', local: { origem: 'aparelho', ...PONTO_EXATO, margemEmMetros: 2_000 } },
  { caso: 'em Boa Vista', local: { origem: 'aparelho', latitude: 2.8235, longitude: -60.6758, margemEmMetros: 50 } },
  { caso: 'em Porto Alegre', local: { origem: 'aparelho', latitude: -30.0346, longitude: -51.2177, margemEmMetros: 50 } },
  { caso: 'em Fernando de Noronha', local: { origem: 'aparelho', latitude: -3.8547, longitude: -32.4233, margemEmMetros: 50 } },
  // A cerca de 11 km do contorno, que não acompanha o recorte daquele litoral: Praia de São Jorge, em Godofredo Viana.
  { caso: 'no litoral recortado do Maranhão', local: { origem: 'aparelho', latitude: -1.1728, longitude: -45.6375, margemEmMetros: 50 } },
];

const RECUSADOS = [
  { caso: 'margem acima de 2 km', local: { origem: 'aparelho', ...PONTO_EXATO, margemEmMetros: 2_001 } },
  { caso: 'margem ausente', local: { origem: 'aparelho', latitude: PONTO_EXATO.latitude, longitude: PONTO_EXATO.longitude } },
  { caso: 'margem negativa', local: { origem: 'aparelho', ...PONTO_EXATO, margemEmMetros: -1 } },
  { caso: 'em Lisboa', local: { origem: 'aparelho', latitude: 38.7223, longitude: -9.1393, margemEmMetros: 50 } },
  { caso: 'em Buenos Aires', local: { origem: 'aparelho', latitude: -34.6037, longitude: -58.3816, margemEmMetros: 50 } },
  // Dentro de um retângulo em volta do Brasil, mas fora do contorno.
  { caso: 'em La Paz', local: { origem: 'aparelho', latitude: -16.4897, longitude: -68.1193, margemEmMetros: 50 } },
  { caso: 'em Assunção', local: { origem: 'aparelho', latitude: -25.2637, longitude: -57.5759, margemEmMetros: 50 } },
  { caso: 'no meio do Atlântico', local: { origem: 'aparelho', latitude: -13, longitude: -25, margemEmMetros: 50 } },
  { caso: 'latitude fora da faixa', local: { origem: 'aparelho', latitude: -91, longitude: -38.5, margemEmMetros: 50 } },
  { caso: 'longitude fora da faixa', local: { origem: 'aparelho', latitude: -12.9, longitude: 181, margemEmMetros: 50 } },
  { caso: 'coordenada em texto', local: { origem: 'aparelho', latitude: 'aqui', longitude: 'ali', margemEmMetros: 50 } },
];

describe('CA-43 sem um ponto confiável no Brasil, não publica', () => {
  test.for(ACEITOS)('CA-43 aceita $caso', async ({ local }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ localizacao: local }));
    // Assert
    esperarSucesso(resposta);
  });

  test.for(RECUSADOS)('CA-43 recusa $caso, sem gravar', async ({ local }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).publicar(await novoEnvio({ localizacao: local }));
    // Assert
    esperarCamposRecusados(resposta, 'localizacao');
    await esperarNadaGravado(cenario);
  });

  test.for(RECUSADOS.slice(0, 4))('CA-43 ao editar, recusa $caso e mantém o ponto', async ({ local }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicar(aparelho);
    const antes = await cenario.lerPonto(id);
    // Act
    const resposta = await anunciosDe(aparelho).editar(id, await edicaoDe(aparelho, id, { localizacao: local }));
    // Assert
    esperarCamposRecusados(resposta, 'localizacao');
    expect(await cenario.lerPonto(id)).toEqual(antes);
  });
});

const NUMEROS_ACEITOS = [
  { caso: 'celular com máscara', entrada: '(71) 90000-0001', gravado: WHATSAPP },
  { caso: 'celular só com dígitos', entrada: '71900000001', gravado: WHATSAPP },
  { caso: 'celular com +55', entrada: '+55 71 90000-0001', gravado: WHATSAPP },
  { caso: 'fixo', entrada: '(71) 3000-0001', gravado: '+557130000001' },
];

const NUMEROS_RECUSADOS = [
  { caso: 'DDD inexistente', entrada: '(20) 90000-0001' },
  { caso: 'dígitos a menos', entrada: '(71) 9000-001' },
  { caso: 'número de outro país', entrada: '+1 212 555 0100' },
];

const gravar = [
  {
    nome: 'publicar',
    pedir: async (a: Aparelho, whatsapp: string) =>
      anunciosDe(a).publicar(await novoEnvio({ contato: { nome: 'Joana Prado', whatsapp } })),
  },
  {
    nome: 'editar',
    pedir: async (a: Aparelho, whatsapp: string) => {
      const id = await publicar(a);
      return anunciosDe(a).editar(id, await edicaoDe(a, id, { contato: { nome: 'Joana Prado', whatsapp } }));
    },
  },
];

describe('CA-46 o contato é um WhatsApp brasileiro e nunca é público', () => {
  test.for(NUMEROS_ACEITOS)('CA-46 aceita $caso', async ({ entrada, gravado }) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const id = await publicar(aparelho, await novoEnvio({ contato: { nome: 'Joana Prado', whatsapp: entrada } }));
    // Assert: gravado no formato E.164, como os exemplos.
    expect(await cenario.lerContato(id)).toEqual({ nome: 'Joana Prado', whatsapp: gravado });
    expect((await proprioAnuncio(aparelho, id)).contato.whatsapp).toBe(gravado);
  });

  test.for(gravar.flatMap((operacao) => NUMEROS_RECUSADOS.map((numero) => ({ ...operacao, ...numero }))))(
    'CA-46 $nome recusa $caso, sem efeito',
    async ({ pedir, entrada }) => {
      // Arrange
      const cenario = await cenarioDePublicacao();
      const { aparelho } = await usuarioComAceite(cenario);
      // Act
      const resposta = await pedir(aparelho, entrada);
      // Assert
      esperarCamposRecusados(resposta, 'contato.whatsapp');
      expect(resposta.texto).not.toContain(entrada);
      expect((await cenario.despejarAnuncios()).includes(entrada)).toBe(false);
    },
  );

  test('CA-46 nome e número não aparecem em resposta pública nem na do envio', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const publicado = await anunciosDe(aparelho).publicar(await novoEnvio({ contato: CONTATO_SENTINELA }));
    const { id } = publicado.json<{ id: string }>();
    await aprovar(id);
    // Act
    const publicas = [await cenario.get('/anuncios'), await cenario.get(`/anuncios/${id}`)];
    // Assert
    for (const { texto } of [publicado, ...publicas]) {
      expect(texto).toContain(id);
      for (const trecho of ['Zuleica', 'Sentinela', '987650123']) expect(texto).not.toContain(trecho);
    }
  });

  test('CA-42 CA-46 os logs de sucesso e de falha não têm coordenada, contato nem textos', async () => {
    // Arrange: o nome do arquivo e a chave do envio também não podem ir para o log.
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const dados = { ...TEXTOS, contato: CONTATO_SENTINELA };
    const fotos = [{ ...(await fotoValida()), nome: 'arquivo-sentinela.jpg' }];
    const certo = await novoEnvio(dados, { fotos });
    const recusado = await novoEnvio({ ...dados, bairro: '' }, { fotos });
    const semArmazenamento = await novoEnvio(dados, { fotos });
    // Act: sucesso, recusa e falha do armazenamento, ao publicar e ao editar.
    const id = await publicar(aparelho, certo);
    const edicao = await edicaoDe(aparelho, id, { localizacao: OUTRO_PONTO_EXATO });
    edicao.fotos = fotos;
    const respostas = [await anunciosDe(aparelho).editar(id, edicao)];
    // Depois da primeira edição: a foto citada é a que entrou.
    const seguinte = await edicaoDe(aparelho, id, { localizacao: OUTRO_PONTO_EXATO });
    seguinte.fotos.push(...fotos);
    respostas.push(
      await anunciosDe(aparelho).publicar(recusado),
      await anunciosDe(aparelho).editar(id, { ...seguinte, dados: { ...seguinte.dados, bairro: '' } }),
    );
    await cenario.derrubarArmazenamento();
    respostas.push(
      await anunciosDe(aparelho).publicar(semArmazenamento),
      await anunciosDe(aparelho).editar(id, seguinte),
    );
    await cenario.restaurarArmazenamento();
    // Assert
    expect(respostas.map(({ status }) => status)).toEqual([200, 400, 400, 503, 503]);
    const logs = cenario.lerLogs().join('\n');
    const proibidos = [
      'Zuleica',
      '987650123',
      ...COORDENADAS_EXATAS,
      ...Object.values(TEXTOS),
      'arquivo-sentinela',
      certo.chave!,
      recusado.chave!,
      semArmazenamento.chave!,
    ];
    for (const trecho of proibidos) expect(logs).not.toContain(trecho);
  });
});
