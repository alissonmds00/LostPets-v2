// A versão nova dos termos e o que já existia antes da verificação (CA-109).
// Para ativar um teste, o harness de `suporte/moderacao.ts` precisa estar implementado; confira os nomes em
// `suporte/nomes-da-moderacao.ts` e apague a linha `skip('pendente: CA-xx')`.
import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';
import { describe, expect, test } from 'vitest';
import {
  administrador,
  bancoAnteriorAModeracao,
  cenarioDeModeracao,
  COLUNA,
  COMUM,
  esperarRecusa,
  fila,
  foto,
  gravarEmAnalise,
  pedirFila,
  publicarCom,
  liberar,
  semCobrir,
  VERSAO_ANTERIOR_DOS_TERMOS,
} from '../suporte/moderacao.js';
import { usuarioSemAceite } from '../suporte/identidade.js';
import { anunciosDe, novoEnvio } from '../suporte/publicacao.js';

describe('CA-109 os termos dizem das fotos, e o que já existia conta como verificado', () => {
  test('CA-109 a versão atual dos termos é posterior à anterior a esta feature', ({ skip }) => {
    skip('pendente: CA-109');
    // Assert
    expect(VERSAO_ATUAL_DOS_TERMOS > VERSAO_ANTERIOR_DOS_TERMOS).toBe(true);
  });

  test('CA-109 quem só aceitou a versão anterior não publica nem decide até aceitar a nova', async ({ skip }) => {
    skip('pendente: CA-109');
    // Arrange: um administrador nessa situação.
    const { cenario, dono } = await cenarioDeModeracao();
    const admin = await usuarioSemAceite(cenario);
    await cenario.concederPapelDeAdministrador(admin.conta.id);
    await cenario.gravarAceite(admin.conta.id, VERSAO_ANTERIOR_DOS_TERMOS);
    const { id, fotos } = await gravarEmAnalise(cenario, dono.conta.id, ['retida']);
    const envio = await novoEnvio({}, { fotos: [await foto(COMUM.primeira)] });
    // Act e assert
    esperarRecusa(await anunciosDe(admin.aparelho).publicar(envio), 403, 'falta_aceite');
    esperarRecusa(await pedirFila(admin.aparelho), 403, 'falta_aceite');
    esperarRecusa(await liberar(admin.aparelho, id, semCobrir(fotos)), 403, 'falta_aceite');
    await cenario.gravarAceite(admin.conta.id, VERSAO_ATUAL_DOS_TERMOS);
    expect((await pedirFila(admin.aparelho)).status).toBe(200);
    expect((await liberar(admin.aparelho, id, semCobrir(fotos))).status).toBeLessThan(300);
  });

  test('CA-109 a migração deixa as fotos existentes aprovadas, sem mudar o estado dos anúncios', async ({ skip }) => {
    skip('pendente: CA-109');
    // Arrange: um anúncio em cada estado, com uma foto, no banco de antes da feature.
    const antigo = await bancoAnteriorAModeracao();
    try {
      const estados = ['ativo', 'em_analise', 'encerrado', 'expirado', 'suspenso'];
      const conta = await antigo.conexao.query<{ id: string }>(
        `INSERT INTO conta (nome, email, email_verificado, criada_em, atualizada_em)
         VALUES ('Antiga', 'antiga@exemplo.test', false, now(), now()) RETURNING id`,
      );
      for (const estado of estados) {
        await antigo.conexao.query(
          `WITH novo AS (
             INSERT INTO anuncio (tipo, estado, titulo, descricao, especie, bairro, cidade, uf, localizacao_aproximada,
                                  publicado_em, data_do_ocorrido, origem_do_ponto, conta_id, desfecho, encerrado_em)
             VALUES ('perdido', $1, 'Antigo', 'Antes da feature', 'cachorro', 'Centro', 'Salvador', 'BA',
                     ST_SetSRID(ST_MakePoint(-38.51, -12.97), 4326), '2026-01-10T12:00:00Z', '2026-01-09', 'aparelho',
                     $2, $3, $4)
             RETURNING id
           )
           INSERT INTO anuncio_foto (anuncio_id, ordem, chave) SELECT id, 1, 'testes/antiga.jpg' FROM novo`,
          [
            estado,
            conta.rows[0]!.id,
            estado === 'encerrado' ? 'outro' : null,
            estado === 'encerrado' ? '2026-02-01T12:00:00Z' : null,
          ],
        );
      }
      // Act
      await antigo.aplicarAsDemais();
      // Assert
      const { rows } = await antigo.conexao.query<{ estado: string; verificacao: string }>(
        `SELECT a.estado, f.${COLUNA.verificacao} AS verificacao FROM anuncio a JOIN anuncio_foto f ON f.anuncio_id = a.id`,
      );
      expect(rows.map((r) => r.estado).sort()).toEqual([...estados].sort());
      expect(rows.map((r) => r.verificacao)).toEqual(estados.map(() => 'aprovada'));
    } finally {
      await antigo.fechar();
    }
  });

  test('CA-109 os exemplos do seed contam como verificados e não são enviados', async ({ skip }) => {
    skip('pendente: CA-109');
    // Arrange
    const { cenario, openai, dono } = await cenarioDeModeracao();
    await cenario.executarSeed();
    // Act
    await fila.reconciliar();
    await fila.aguardar();
    // Assert
    expect(openai.recebidos()).toEqual([]);
    const admin = await administrador(cenario);
    expect((await pedirFila(admin.aparelho)).json()).toEqual({ itens: [] });
    // O anúncio novo continua sendo verificado.
    await publicarCom(dono.aparelho, COMUM.primeira);
    await fila.aguardar();
    expect(openai.recebidos()).toHaveLength(1);
  });
});
