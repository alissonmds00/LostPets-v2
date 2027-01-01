import { FOTO_NOVA, type DadosDaEdicao } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao, type Transacao } from '../banco/transacao.js';
import { CamposRecusados, SemConfirmacao } from '../erros/recusa.js';
import { FilaDaVerificacao } from '../fila/fila.js';
import { Ceps } from '../localizacao/index.js';
import { conferirEditavel } from './editavel.js';
import { anuncio, anuncioContato, anuncioFoto } from './esquema.js';
import { Fotos } from './fotos.js';
import type { FotoRecebida } from './ler-envio.js';
import { ativarSePassou } from './para-a-moderacao.js';
import { colunasDoLocal } from './ponto.js';

@Injectable()
export class Edicao {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    private readonly fotos: Fotos,
    private readonly ceps: Ceps,
    private readonly fila: FilaDaVerificacao,
  ) {}

  /**
   * Grava a edição inteira, com a auditoria: tudo ou nada. Tipo e data de publicação não mudam (CA-47). A foto nova
   * põe o anúncio Em análise; sem ela, o que já não tem foto a resolver fica Ativo na hora (CA-95, CA-96). A linha
   * travada põe em fila as edições simultâneas: vale a última, sem misturar campos.
   * `arquivos` são as fotos novas, na ordem em que `FOTO_NOVA` aparece em `dados.fotos`.
   */
  async editar(
    anuncioId: string,
    contaId: string,
    dados: DadosDaEdicao,
    arquivos: FotoRecebida['buffer'][],
    { codigoDaRequisicao, gastoNoBancoMs }: { codigoDaRequisicao: string; gastoNoBancoMs: number },
  ): Promise<void> {
    const inicio = performance.now();
    const { localizacao, uf, cidade } = dados;
    // Sem localização nova, a cidade e a UF enviadas são ignoradas: o lugar fica como está (CA-60).
    const local = localizacao ? await colunasDoLocal(this.ceps, { localizacao, uf, cidade }) : {};
    const gastoMs = gastoNoBancoMs + performance.now() - inicio;

    // As novas vão antes, como na publicação. As removidas só saem depois da confirmação.
    const lugares = dados.fotos.flatMap((foto, i) => (foto === FOTO_NOVA ? i + 1 : []));
    const novas = await this.fotos.guardar(arquivos, lugares);

    let trocadas: FotosTrocadas;
    try {
      trocadas = await this.gravar(anuncioId, contaId, dados, local, novas, codigoDaRequisicao, gastoMs);
    } catch (erro) {
      // Com o `commit` já pedido, o anúncio pode apontar para as novas ou ainda para as antigas: nenhuma sai.
      if (!(erro instanceof SemConfirmacao)) await this.fotos.apagar(novas);
      throw erro;
    }
    if (trocadas.novas.length > 0) await this.fila.criar(trocadas.novas);
    await this.fotos.apagar(trocadas.removidas);
  }

  private gravar(
    anuncioId: string,
    contaId: string,
    dados: DadosDaEdicao,
    local: Partial<Awaited<ReturnType<typeof colunasDoLocal>>>,
    novas: string[],
    codigoDaRequisicao: string,
    gastoNoBancoMs: number,
  ): Promise<FotosTrocadas> {
    return emTransacao(this.banco, gastoNoBancoMs, async (transacao, conferirPrazo) => {
      const [atual] = await transacao
        .select({ contaId: anuncio.contaId, estado: anuncio.estado })
        .from(anuncio)
        .where(eq(anuncio.id, anuncioId))
        .for('update');
      // Pode ter saído do ar enquanto o envio chegava.
      conferirEditavel(atual, contaId);

      conferirPrazo();
      const trocadas = await trocarFotos(transacao, anuncioId, dados.fotos, novas, conferirPrazo);

      conferirPrazo();
      // As colunas são citadas uma a uma, como na publicação. O Drizzle pula `undefined`: o opcional apagado vai como
      // `null`, e sem localização nova `local` vem vazio.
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
          ...local,
          dataDoOcorrido: dados.dataDoOcorrido ?? null,
          // Já Em análise, o instante fica: uma foto nova não reinicia a contagem para o administrador.
          ...(novas.length > 0 && atual!.estado === 'ativo' && { estado: 'em_analise', emAnaliseDesde: new Date() }),
        })
        .where(eq(anuncio.id, anuncioId));

      conferirPrazo();
      await ativarSePassou(transacao, anuncioId);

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
      return trocadas;
    });
  }
}

interface FotosTrocadas {
  /** Os identificadores das que entraram. */
  novas: string[];
  /** As chaves das que saíram. */
  removidas: string[];
}

/**
 * Deixa o anúncio com as fotos de `lista`, nessa ordem. Todas as linhas saem e
 * voltam, porque a ordem única é conferida a cada linha, e uma troca de posições esbarraria nela. A foto mantida volta
 * com o mesmo resultado da verificação e o mesmo identificador, que a tela aberta e a repetição do envio ainda citam.
 */
async function trocarFotos(
  transacao: Transacao,
  anuncioId: string,
  lista: DadosDaEdicao['fotos'],
  novas: string[],
  conferirPrazo: () => void,
): Promise<FotosTrocadas> {
  const antes = await transacao
    .delete(anuncioFoto)
    .where(eq(anuncioFoto.anuncioId, anuncioId))
    .returning({ id: anuncioFoto.id, chave: anuncioFoto.chave, verificacao: anuncioFoto.verificacao });
  const porId = new Map(antes.map((foto) => [foto.id, foto]));
  const chavesNovas = novas.values();
  const depois = lista.map((foto, i) => {
    const linha = { anuncioId, ordem: i + 1 };
    if (foto === FOTO_NOVA) return { ...linha, chave: chavesNovas.next().value! };
    const mantida = porId.get(foto);
    // Outra edição a removeu enquanto este envio chegava.
    if (!mantida) throw new CamposRecusados(['fotos']);
    return { ...linha, ...mantida };
  });

  conferirPrazo();
  const gravadas = await transacao
    .insert(anuncioFoto)
    .values(depois)
    .returning({ id: anuncioFoto.id, chave: anuncioFoto.chave });
  const ficaram = new Set(depois.map(({ chave }) => chave));
  return {
    novas: gravadas.filter(({ id }) => !porId.has(id)).map(({ id }) => id),
    removidas: antes.map(({ chave }) => chave).filter((chave) => !ficaram.has(chave)),
  };
}
