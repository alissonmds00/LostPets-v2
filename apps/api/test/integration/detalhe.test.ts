// GET /anuncios/{id}: CA-07, CA-08, CA-09 e o formato das datas (CA-16).
// Para ativar um teste, implemente o harness e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import {
  ambienteLimpo,
  CONTATO_SENTINELA,
  ESTADOS_NAO_ATIVOS,
  novoAnuncio,
  TRECHOS_PROIBIDOS,
  type Ambiente,
  type Resposta,
} from '../suporte/ambiente.js';
import type { CorpoDeErro, DetalheDoAnuncio, PaginaDeAnuncios } from '../suporte/contrato.js';

const ID_INEXISTENTE = '01900000-0000-7000-8000-000000000000';

async function detalhar(amb: Ambiente, id: string) {
  const resposta = await amb.get(`/anuncios/${id}`);
  expect(resposta.status).toBe(200);
  return resposta.json<DetalheDoAnuncio>();
}

/** O 404 é "o mesmo" quando só o código da requisição muda. */
function semCodigoDaRequisicao(resposta: Resposta) {
  const { codigoDaRequisicao, ...resto } = resposta.json<CorpoDeErro>();
  expect(codigoDaRequisicao).toEqual(expect.any(String));
  return resto;
}

describe('CA-07 dados públicos do detalhe', () => {
  test('CA-07 devolve todos os campos, com as fotos na ordem e URL absoluta', async ({ skip }) => {
    skip('pendente: CA-07');
    // Arrange: todos os opcionais preenchidos; fotos gravadas fora de ordem.
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(
      novoAnuncio({
        tipo: 'encontrado',
        titulo: 'Gata encontrada no portão',
        descricao: 'Estava assustada.',
        especie: 'gato',
        nome: 'Mel',
        sexo: 'femea',
        porte: 'pequeno',
        cor: 'Tricolor',
        pontoDeReferencia: 'Perto da praça da matriz',
        dataDoOcorrido: '2026-01-14',
        publicadoEm: '2026-01-15T12:00:00.000Z',
        fotos: [
          { ordem: 2, chave: 'testes/b.jpg' },
          { ordem: 1, chave: 'testes/a.jpg' },
          { ordem: 3, chave: 'testes/c.jpg' },
        ],
      }),
    );
    // Act
    const detalhe = await detalhar(amb, id);
    // Assert
    expect(detalhe).toMatchObject({
      id,
      tipo: 'encontrado',
      titulo: 'Gata encontrada no portão',
      descricao: 'Estava assustada.',
      especie: 'gato',
      nome: 'Mel',
      sexo: 'femea',
      porte: 'pequeno',
      cor: 'Tricolor',
      pontoDeReferencia: 'Perto da praça da matriz',
      bairro: 'Centro',
      cidade: 'Salvador',
      uf: 'BA',
      dataDoOcorrido: '2026-01-14',
      publicadoEm: '2026-01-15T12:00:00.000Z',
    });
    expect(detalhe.fotos.map((url) => url.split('/').at(-1))).toEqual(['a.jpg', 'b.jpg', 'c.jpg']);
    expect(detalhe.fotos.every((url) => /^https?:\/\//.test(url))).toBe(true);
  });

  test('CA-07 campo opcional não informado não aparece na resposta', async ({ skip }) => {
    skip('pendente: CA-07');
    // Arrange: Doação sem nenhum opcional e sem data do ocorrido.
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio({ tipo: 'doacao' }));
    // Act
    const detalhe = await detalhar(amb, id);
    // Assert: ausente, e não `null` nem texto vazio.
    for (const campo of ['nome', 'sexo', 'porte', 'cor', 'pontoDeReferencia', 'dataDoOcorrido']) {
      expect(detalhe).not.toHaveProperty(campo);
    }
  });
});

describe('CA-08 anúncio indisponível', () => {
  test.for(ESTADOS_NAO_ATIVOS)('CA-08 anúncio %s responde o mesmo 404 de um id inexistente', async (estado, { skip }) => {
    skip('pendente: CA-08');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio({ estado }));
    // Act
    const naoAtivo = await amb.get(`/anuncios/${id}`);
    const inexistente = await amb.get(`/anuncios/${ID_INEXISTENTE}`);
    // Assert
    expect(naoAtivo.status).toBe(404);
    expect(inexistente.status).toBe(404);
    expect(semCodigoDaRequisicao(naoAtivo)).toEqual(semCodigoDaRequisicao(inexistente));
  });

  test.for([
    { nome: 'texto', id: 'abc' },
    { nome: 'número', id: '123' },
    { nome: 'uuid com caractere inválido', id: '01900000-0000-7000-8000-00000000000g' },
    { nome: 'uuid v4 inexistente', id: '6f1c2a9e-3b4d-4c5e-9f80-1a2b3c4d5e6f' },
    { nome: 'tentativa de injeção', id: "1'%20OR%20'1'='1" },
    { nome: 'muito longo', id: 'a'.repeat(500) },
  ])('CA-08 id malformado ($nome) responde o mesmo 404', async (caso, { skip }) => {
    skip('pendente: CA-08');
    // Arrange
    const amb = await ambienteLimpo();
    await amb.inserirAnuncio(novoAnuncio());
    // Act
    const malformado = await amb.get(`/anuncios/${caso.id}`);
    const inexistente = await amb.get(`/anuncios/${ID_INEXISTENTE}`);
    // Assert: nem 400 nem 500.
    expect(malformado.status).toBe(404);
    expect(semCodigoDaRequisicao(malformado)).toEqual(semCodigoDaRequisicao(inexistente));
  });
});

describe('CA-09 contato e coordenada nunca são públicos', () => {
  test('CA-09 lista e detalhe, sem credencial, não trazem nome do contato, WhatsApp nem coordenada', async ({ skip }) => {
    skip('pendente: CA-09');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio({ latitude: -12.97, longitude: -38.51 }));
    await amb.inserirContato(id, CONTATO_SENTINELA);
    // Act
    const lista = await amb.get('/anuncios');
    const detalhe = await amb.get(`/anuncios/${id}`);
    // Assert: garante que o anúncio veio, para a ausência significar algo.
    expect(lista.json<PaginaDeAnuncios>().itens.map((i) => i.id)).toEqual([id]);
    expect(detalhe.status).toBe(200);
    for (const resposta of [lista, detalhe]) {
      const tudo = `${resposta.texto}\n${JSON.stringify(resposta.cabecalhos)}`;
      for (const trecho of TRECHOS_PROIBIDOS) {
        expect(tudo).not.toContain(trecho);
      }
      expect(resposta.texto).not.toMatch(/"(contato|whatsapp|telefone|latitude|longitude|lat|lng|lon|localizacao\w*|coordenada\w*|coordinates)"\s*:/i);
    }
  });
});

describe('CA-16 formato das datas na API', () => {
  test('CA-16 data do ocorrido sai como dia, sem deslocar, e publicação sai em UTC', async ({ skip }) => {
    skip('pendente: CA-16');
    // Arrange: 02:30Z ainda é o dia 14 em America/Sao_Paulo.
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(
      novoAnuncio({ publicadoEm: '2026-01-15T02:30:00.000Z', dataDoOcorrido: '2026-01-14' }),
    );
    // Act
    const detalhe = await detalhar(amb, id);
    const lista = (await amb.get('/anuncios')).json<PaginaDeAnuncios>();
    // Assert
    for (const anuncio of [detalhe, lista.itens[0]!]) {
      expect(anuncio.dataDoOcorrido).toBe('2026-01-14');
      expect(anuncio.publicadoEm).toBe('2026-01-15T02:30:00.000Z');
    }
  });
});
