import type { AnuncioPublicado, DadosDaPublicacao } from '@lost-pets/contracts';
import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao, type Transacao } from '../banco/transacao.js';
import { LimiteAtingido, SemConfirmacao } from '../erros/recusa.js';
import { FilaDaVerificacao } from '../fila/fila.js';
import { anuncio, anuncioContato, anuncioFoto, type Estado } from './esquema.js';
import { Ceps } from '../localizacao/index.js';
import { Fotos } from './fotos.js';
import type { FotoRecebida } from './ler-envio.js';
import { LimiteDeAnuncios } from './limite.js';
import { colunasDoLocal } from './ponto.js';

/** O único ponto que escolhe o estado de um anúncio novo. Fica Ativo quando as fotos passam (CA-94). */
const ESTADO_INICIAL: Estado = 'em_analise';

@Injectable()
export class Publicacao {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    private readonly fotos: Fotos,
    private readonly limite: LimiteDeAnuncios,
    private readonly ceps: Ceps,
    private readonly fila: FilaDaVerificacao,
  ) {}

  /**
   * Devolve o id do anúncio. Anúncio, fotos, contato e auditoria: tudo ou nada. Repetir uma chave aceita devolve o mesmo
   * id, com `jaPublicado` e sem gravar nada (CA-41), mesmo no limite. Fora isso, quem chegou ao limite é recusado (CA-40).
   */
  async publicar(
    contaId: string,
    dados: DadosDaPublicacao,
    arquivos: FotoRecebida['buffer'][],
    codigoDaRequisicao: string,
  ): Promise<AnuncioPublicado> {
    const inicio = performance.now();
    // Antes de gravar fotos. A chave é procurada depois do limite: se outro envio com ela ocupou a última vaga entre as
    // duas consultas, a segunda já o vê. Na ordem contrária, um envio aceito seria recusado.
    const semVagaAte = await this.limite.proximaVaga(contaId);
    const jaPublicado = await this.procurar(contaId, dados.chave);
    if (jaPublicado) return { id: jaPublicado, jaPublicado: true };
    if (semVagaAte) throw new LimiteAtingido(semVagaAte, this.limite.emVigor);
    const local = await colunasDoLocal(this.ceps, dados);
    const gasto = performance.now() - inicio;

    // As fotos vão antes: nenhum anúncio gravado aponta para um arquivo que não existe.
    const chaves = await this.fotos.guardar(arquivos);

    let vencedor: string | undefined;
    try {
      const novo = await emTransacao(this.banco, gasto, async (transacao, conferirPrazo) => {
        await umEnvioPorVez(transacao, contaId);
        // Com a trava, o que os outros envios da conta publicaram já está à vista.
        conferirPrazo();
        vencedor = await this.procurar(contaId, dados.chave, transacao);
        if (vencedor) return;
        conferirPrazo();
        const vaga = await this.limite.proximaVaga(contaId, transacao);
        if (vaga) throw new LimiteAtingido(vaga, this.limite.emVigor);

        const gravado = await gravar(transacao, contaId, dados, local, chaves, conferirPrazo);
        await registrarAuditoria(transacao, {
          contaId,
          anuncioId: gravado.id,
          acao: 'anuncio_publicado',
          resultado: 'sucesso',
          codigoDaRequisicao,
        });
        return gravado;
      });
      if (novo) {
        await this.fila.criar(novo.fotos);
        return { id: novo.id };
      }
    } catch (erro) {
      // Quem perdeu a corrida não tem o que confirmar: segue para o anúncio do outro envio.
      if (!vencedor) {
        // Com o `commit` já pedido, o anúncio pode existir: melhor sobrar uma foto solta que um anúncio sem foto.
        if (!(erro instanceof SemConfirmacao)) await this.fotos.apagar(chaves);
        throw erro;
      }
    }

    // Outro envio com a mesma chave confirmou antes. As fotos dele têm outras chaves no armazenamento.
    await this.fotos.apagar(chaves);
    if (!vencedor) throw new ServiceUnavailableException();
    return { id: vencedor, jaPublicado: true };
  }

  /** O anúncio que a conta já publicou com esta chave. */
  private async procurar(
    contaId: string,
    chave: string,
    banco: Pick<Banco, 'select'> = this.banco,
  ): Promise<string | undefined> {
    const [publicado] = await banco
      .select({ id: anuncio.id })
      .from(anuncio)
      .where(and(eq(anuncio.contaId, contaId), eq(anuncio.chaveDoEnvio, chave)));
    return publicado?.id;
  }
}

/**
 * Espera a vez da conta e a segura até o fim da transação, para envios simultâneos não passarem do limite. Não trava a
 * linha da conta, que é de `identidade`. Duas contas com o mesmo resumo só esperariam uma pela outra.
 */
async function umEnvioPorVez(transacao: Transacao, contaId: string): Promise<void> {
  await transacao.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`anuncios.publicar:${contaId}`}, 0))`);
}

async function gravar(
  transacao: Transacao,
  contaId: string,
  dados: DadosDaPublicacao,
  local: Awaited<ReturnType<typeof colunasDoLocal>>,
  chaves: string[],
  conferirPrazo: () => void,
): Promise<{ id: string; fotos: string[] }> {
  const agora = new Date();
  conferirPrazo();
  // As colunas são citadas uma a uma: o ponto recebido e o contato não podem ir junto.
  const [gravado] = await transacao
    .insert(anuncio)
    .values({
      contaId,
      chaveDoEnvio: dados.chave,
      estado: ESTADO_INICIAL,
      publicadoEm: agora,
      emAnaliseDesde: agora,
      tipo: dados.tipo,
      titulo: dados.titulo,
      descricao: dados.descricao,
      especie: dados.especie,
      nome: dados.nome,
      sexo: dados.sexo,
      porte: dados.porte,
      cor: dados.cor,
      pontoDeReferencia: dados.pontoDeReferencia,
      bairro: dados.bairro,
      ...local,
      dataDoOcorrido: dados.dataDoOcorrido,
    })
    .returning({ id: anuncio.id });
  const anuncioId = gravado!.id;

  conferirPrazo();
  const fotos = await transacao
    .insert(anuncioFoto)
    .values(chaves.map((chave, i) => ({ anuncioId, ordem: i + 1, chave })))
    .returning({ id: anuncioFoto.id });
  conferirPrazo();
  await transacao
    .insert(anuncioContato)
    .values({ anuncioId, nome: dados.contato.nome, whatsapp: dados.contato.whatsapp });
  conferirPrazo();
  return { id: anuncioId, fotos: fotos.map(({ id }) => id) };
}
