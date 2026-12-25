import type { DadosDaEdicao } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { conferirEditavel } from './editavel.js';
import { anuncio, anuncioContato } from './esquema.js';
import { emTransacao } from './transacao.js';

@Injectable()
export class Edicao {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /**
   * Grava a edição inteira, com a auditoria: tudo ou nada. Tipo, estado e data de publicação não mudam (CA-47). A linha
   * travada põe em fila as edições simultâneas: vale a última, sem misturar campos.
   */
  async editar(
    anuncioId: string,
    contaId: string,
    dados: DadosDaEdicao,
    { codigoDaRequisicao, gastoNoBancoMs }: { codigoDaRequisicao: string; gastoNoBancoMs: number },
  ): Promise<void> {
    await emTransacao(this.banco, gastoNoBancoMs, async (transacao, conferirPrazo) => {
      const [atual] = await transacao
        .select({ contaId: anuncio.contaId, estado: anuncio.estado })
        .from(anuncio)
        .where(eq(anuncio.id, anuncioId))
        .for('update');
      // Pode ter saído do ar enquanto o envio chegava.
      conferirEditavel(atual, contaId);

      conferirPrazo();
      // As colunas são citadas uma a uma, como na publicação. O Drizzle pula `undefined`: o opcional apagado vai como `null`.
      await transacao
        .update(anuncio)
        .set({
          titulo: dados.titulo,
          descricao: dados.descricao,
          especie: dados.especie,
          nome: dados.nome ?? null,
          sexo: dados.sexo ?? null,
          porte: dados.porte ?? null,
          cor: dados.cor ?? null,
          pontoDeReferencia: dados.pontoDeReferencia ?? null,
          bairro: dados.bairro,
          cidade: dados.cidade,
          uf: dados.uf,
          dataDoOcorrido: dados.dataDoOcorrido ?? null,
        })
        .where(eq(anuncio.id, anuncioId));

      conferirPrazo();
      const contato = { nome: dados.contato.nome, whatsapp: dados.contato.whatsapp };
      await transacao
        .insert(anuncioContato)
        .values({ anuncioId, ...contato })
        .onConflictDoUpdate({ target: anuncioContato.anuncioId, set: contato });

      conferirPrazo();
      await registrarAuditoria(transacao, {
        contaId,
        anuncioId,
        acao: 'anuncio_editado',
        resultado: 'sucesso',
        codigoDaRequisicao,
      });
    });
  }
}
