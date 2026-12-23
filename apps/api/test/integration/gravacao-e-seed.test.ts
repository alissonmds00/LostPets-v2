// Regras de domínio no banco (CA-18) e seed repetível (CA-15).
// Para ativar um teste, implemente o harness e apague a linha `skip('pendente: CA-xx')`.
import { describe, expect, test } from 'vitest';
import {
  ambienteLimpo,
  CONTATO_SENTINELA,
  diaEmSaoPaulo,
  novoAnuncio,
  type NovoAnuncio,
} from '../suporte/ambiente.js';
import type { Porte, Sexo } from '../suporte/contrato.js';

/** Recusa do próprio banco: dado inválido (22), restrição (23) ou gatilho (P0). */
const RECUSA_DO_BANCO = { code: expect.stringMatching(/^(22|23|P0)/) };

const fotos = (quantas: number) =>
  Array.from({ length: quantas }, (_, i) => ({ ordem: i + 1, chave: `testes/${i + 1}.jpg` }));

describe('CA-18 o banco recusa anúncio que viola o domínio', () => {
  test('CA-18 aceita todos os textos no limite, acentuados, e 5 fotos', async ({ skip }) => {
    skip('pendente: CA-18');
    // Arrange: controle positivo dos testes de recusa.
    const amb = await ambienteLimpo();
    // Act
    const gravacao = amb.inserirAnuncio(
      novoAnuncio({
        titulo: 'ã'.repeat(80),
        descricao: 'é'.repeat(1_000),
        pontoDeReferencia: 'ç'.repeat(120),
        fotos: fotos(5),
      }),
    );
    // Assert
    await expect(gravacao).resolves.toEqual(expect.any(String));
  });

  test.for<{ nome: string; dados: Partial<NovoAnuncio> }>([
    { nome: 'título com 81 caracteres', dados: { titulo: 'a'.repeat(81) } },
    { nome: 'descrição com 1001 caracteres', dados: { descricao: 'a'.repeat(1_001) } },
    { nome: 'ponto de referência com 121 caracteres', dados: { pontoDeReferencia: 'a'.repeat(121) } },
    { nome: 'Perdido sem data do ocorrido', dados: { tipo: 'perdido', dataDoOcorrido: null } },
    { nome: 'Encontrado sem data do ocorrido', dados: { tipo: 'encontrado', dataDoOcorrido: null } },
    { nome: 'Doação com data do ocorrido', dados: { tipo: 'doacao', dataDoOcorrido: '2026-01-10' } },
    {
      nome: 'data do ocorrido futura',
      dados: { publicadoEm: '2026-01-15T12:00:00Z', dataDoOcorrido: '2999-01-01' },
    },
    {
      nome: 'data do ocorrido posterior à publicação em America/Sao_Paulo',
      // Publicado em 09/03 às 23h em São Paulo, embora já seja 10/03 em UTC.
      dados: { publicadoEm: '2026-03-10T02:00:00Z', dataDoOcorrido: '2026-03-10' },
    },
    { nome: 'sexo diferente de Macho ou Fêmea', dados: { sexo: 'nao_sei' as Sexo } },
    { nome: 'porte fora de Pequeno, Médio ou Grande', dados: { porte: 'gigante' as Porte } },
    { nome: 'sexta foto', dados: { fotos: fotos(6) } },
    {
      nome: 'ordem de foto repetida',
      dados: { fotos: [{ ordem: 1, chave: 'testes/a.jpg' }, { ordem: 1, chave: 'testes/b.jpg' }] },
    },
  ])('CA-18 recusa $nome', async (caso, { skip }) => {
    skip('pendente: CA-18');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const gravacao = amb.inserirAnuncio(novoAnuncio(caso.dados));
    // Assert
    await expect(gravacao).rejects.toMatchObject(RECUSA_DO_BANCO);
  });

  test('CA-18 aceita data do ocorrido no dia da publicação em America/Sao_Paulo', async ({ skip }) => {
    skip('pendente: CA-18');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    const gravacao = amb.inserirAnuncio(
      novoAnuncio({ publicadoEm: '2026-03-10T02:00:00Z', dataDoOcorrido: '2026-03-09' }),
    );
    // Assert
    await expect(gravacao).resolves.toEqual(expect.any(String));
  });

  test.for([
    'tipo',
    'estado',
    'titulo',
    'descricao',
    'especie',
    'bairro',
    'cidade',
    'uf',
    'latitude',
    'longitude',
    'publicadoEm',
  ] as const)('CA-18 recusa anúncio sem o campo obrigatório %s', async (campo, { skip }) => {
    skip('pendente: CA-18');
    // Arrange: o harness grava NULL na coluna do campo.
    const amb = await ambienteLimpo();
    // Act
    const gravacao = amb.inserirAnuncio({ ...novoAnuncio(), [campo]: null } as unknown as NovoAnuncio);
    // Assert
    await expect(gravacao).rejects.toMatchObject(RECUSA_DO_BANCO);
  });

  test('CA-18 recusa a sexta foto adicionada depois', async ({ skip }) => {
    skip('pendente: CA-18');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio({ fotos: fotos(5) }));
    // Act
    const gravacao = amb.inserirFoto(id, { ordem: 6, chave: 'testes/6.jpg' });
    // Assert
    await expect(gravacao).rejects.toMatchObject(RECUSA_DO_BANCO);
  });

  test('CA-18 recusa o segundo contato do mesmo anúncio', async ({ skip }) => {
    skip('pendente: CA-18');
    // Arrange
    const amb = await ambienteLimpo();
    const id = await amb.inserirAnuncio(novoAnuncio());
    await amb.inserirContato(id, CONTATO_SENTINELA);
    // Act
    const gravacao = amb.inserirContato(id, { nome: 'Outra pessoa', whatsapp: '+5571900000000' });
    // Assert
    await expect(gravacao).rejects.toMatchObject(RECUSA_DO_BANCO);
  });
});

describe('CA-15 seed repetível', () => {
  test('CA-15 rodar o seed duas vezes não duplica anúncios, contatos nem fotos', async ({ skip }) => {
    skip('pendente: CA-15');
    // Arrange
    const amb = await ambienteLimpo();
    await amb.executarSeed();
    const antes = await amb.contarGravados();
    const idsAntes = (await amb.listarGravados()).map((a) => a.id).sort();
    // Act
    await amb.executarSeed();
    // Assert
    expect(antes.anuncios).toBeGreaterThan(0);
    expect(antes.contatos).toBeGreaterThan(0);
    expect(antes.fotos).toBeGreaterThan(0);
    expect(await amb.contarGravados()).toEqual(antes);
    expect((await amb.listarGravados()).map((a) => a.id).sort()).toEqual(idsAntes);
  });

  test('CA-15 rodar o seed em outro dia atualiza as datas dos exemplos, sem duplicar', async ({ skip }) => {
    skip('pendente: CA-15');
    // Arrange: primeira carga com um dia de referência fixo.
    const amb = await ambienteLimpo();
    await amb.executarSeed({ hoje: new Date('2026-01-10T15:00:00Z') });
    const contagens = await amb.contarGravados();
    const antes = new Map((await amb.listarGravados()).map((a) => [a.id, a]));
    // Act: dez dias depois.
    await amb.executarSeed({ hoje: new Date('2026-01-20T15:00:00Z') });
    // Assert: mesmos registros.
    expect(await amb.contarGravados()).toEqual(contagens);
    const depois = await amb.listarGravados();
    expect(depois.map((a) => a.id).sort()).toEqual([...antes.keys()].sort());
    // Todas as datas andam dez dias, em America/Sao_Paulo.
    const dia = (instante: string) => Date.parse(diaEmSaoPaulo(new Date(instante)));
    const DEZ_DIAS = 10 * 86_400_000;
    expect(antes.size).toBeGreaterThan(0);
    for (const atual of depois) {
      const anterior = antes.get(atual.id)!;
      expect(dia(atual.publicadoEm) - dia(anterior.publicadoEm)).toBe(DEZ_DIAS);
      if (anterior.dataDoOcorrido === null) {
        expect(atual.dataDoOcorrido).toBeNull();
      } else {
        expect(Date.parse(atual.dataDoOcorrido!) - Date.parse(anterior.dataDoOcorrido)).toBe(DEZ_DIAS);
      }
    }
  });

  test('CA-15 o seed grava ao menos uma foto em cada anúncio', async ({ skip }) => {
    skip('pendente: CA-15');
    // Arrange
    const amb = await ambienteLimpo();
    // Act
    await amb.executarSeed();
    // Assert
    const gravados = await amb.listarGravados();
    expect(gravados.length).toBeGreaterThan(0);
    expect(gravados.every((a) => a.fotos >= 1)).toBe(true);
  });
});
