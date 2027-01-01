// "Ver o próprio anúncio": por onde o detalhe reconhece o anunciante (CA-53). A edição fica em `edicao.test.ts`.
import { describe, expect, test } from 'vitest';
import {
  anunciosDe,
  cenarioDePublicacao,
  novosDados,
  proprioAnuncio,
  publicarAtivo,
  type CorpoDeRecusa,
} from '../suporte/publicacao.js';
import { usuarioComAceite } from '../suporte/identidade.js';

const CONTATO = { nome: 'Zuleica Sentinela', whatsapp: '+5571900000001' };
const ID_INEXISTENTE = '01990000-0000-7000-8000-000000000000';

describe('CA-53 só o anunciante vê o próprio anúncio', () => {
  test('CA-53 traz os dados editáveis, com o contato e as fotos, e nunca a coordenada', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    const id = await publicarAtivo(cenario, aparelho);
    // Act
    const visto = await proprioAnuncio(aparelho, id);
    // Assert: a lista de chaves é exata, para nada mais sair.
    const { localizacao: _localizacao, ...enviados } = novosDados();
    const publico = (await cenario.get(`/anuncios/${id}`)).json<{ fotos: { url: string }[]; publicadoEm: string }>();
    expect(visto).toEqual({
      ...enviados,
      contato: enviados.contato,
      origemDoPonto: 'aparelho',
      id,
      fotos: publico.fotos.map(({ url }) => ({ id: expect.any(String), url })),
      publicadoEm: publico.publicadoEm,
      estado: 'ativo',
      podeEditar: true,
    });
    expect(Object.keys(visto.contato).sort()).toEqual(['nome', 'whatsapp']);
  });

  test.for([
    { estado: 'ativo', podeEditar: true },
    { estado: 'em_analise', podeEditar: true },
    { estado: 'encerrado', podeEditar: false },
    { estado: 'expirado', podeEditar: false },
    { estado: 'suspenso', podeEditar: false },
  ] as const)('CA-53 o próprio anúncio $estado é visto, e podeEditar é $podeEditar', async (caso) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho, conta } = await usuarioComAceite(cenario);
    const id = await cenario.inserirAnuncioDe(conta.id, { estado: caso.estado });
    await cenario.inserirContato(id, CONTATO);
    // Act
    const visto = await proprioAnuncio(aparelho, id);
    // Assert
    expect(visto).toMatchObject({ podeEditar: caso.podeEditar, contato: CONTATO });
  });

  test('CA-53 anúncio de outra conta, ou sem dono, é recusado sem dado algum', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const dono = await usuarioComAceite(cenario);
    const ativo = await cenario.inserirAnuncioDe(dono.conta.id);
    await cenario.inserirContato(ativo, CONTATO);
    const exDono = await usuarioComAceite(cenario);
    const semDono = await cenario.inserirAnuncioDe(exDono.conta.id, { estado: 'encerrado' });
    await cenario.inserirContato(semDono, CONTATO);
    await cenario.apagarConta(exDono.conta.id);
    const outro = await usuarioComAceite(cenario);
    for (const id of [ativo, semDono]) {
      // Act
      const resposta = await anunciosDe(outro.aparelho).verOProprioAnuncio(id);
      // Assert
      expect(resposta.status).toBe(403);
      expect(resposta.json<CorpoDeRecusa>().codigo).toBe('anuncio_de_outra_conta');
      expect(resposta.texto).not.toContain(CONTATO.nome);
      expect(resposta.texto).not.toContain('900000001');
    }
  });

  test.for([ID_INEXISTENTE, 'nao-e-um-id'])('CA-53 o anúncio %s não existe: 404', async (id) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await anunciosDe(aparelho).verOProprioAnuncio(id);
    // Assert
    expect(resposta.status).toBe(404);
  });
});
