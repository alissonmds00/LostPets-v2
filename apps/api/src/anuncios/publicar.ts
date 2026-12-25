import type { DadosDaPublicacao } from '@lost-pets/contracts';
import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { LimiteAtingido, SemConfirmacao } from '../erros/recusa.js';
import { aproximar } from '../localizacao/index.js';
import { anuncio, anuncioContato, anuncioFoto, type Estado } from './esquema.js';
import { Fotos } from './fotos.js';
import type { FotoRecebida } from './ler-envio.js';
import { LimiteDeAnuncios } from './limite.js';

/** O único ponto que escolhe o estado de um anúncio novo: `moderacao-fotos` o troca por Em análise. */
const ESTADO_INICIAL: Estado = 'ativo';

/**
 * Soma as consultas de antes das fotos e a transação. Depois dele nenhuma consulta começa, nem o `commit`. Cada uma tem o
 * próprio limite, mas várias lentas em sequência somariam mais que os 30 s de uma resposta (CA-45).
 */
const PRAZO_DO_BANCO_MS = 6_000;

type Transacao = Parameters<Parameters<Banco['transaction']>[0]>[0];

@Injectable()
export class Publicacao {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    private readonly fotos: Fotos,
    private readonly limite: LimiteDeAnuncios,
  ) {}

  /**
   * Devolve o id do anúncio. Anúncio, fotos, contato e auditoria: tudo ou nada. Repetir uma chave aceita devolve o mesmo
   * id, sem gravar nada (CA-41), mesmo no limite. Fora isso, quem chegou ao limite é recusado (CA-40).
   */
  async publicar(
    contaId: string,
    dados: DadosDaPublicacao,
    arquivos: FotoRecebida['buffer'][],
    codigoDaRequisicao: string,
  ): Promise<string> {
    const inicio = performance.now();
    // Antes de gravar fotos. A chave é procurada depois do limite: se outro envio com ela ocupou a última vaga entre as
    // duas consultas, a segunda já o vê. Na ordem contrária, um envio aceito seria recusado.
    const semVagaAte = await this.limite.proximaVaga(contaId);
    const jaPublicado = await this.procurar(contaId, dados.chave);
    if (jaPublicado) return jaPublicado;
    if (semVagaAte) throw new LimiteAtingido(semVagaAte);
    const gasto = performance.now() - inicio;

    // As fotos vão antes: nenhum anúncio gravado aponta para um arquivo que não existe.
    const chaves = await this.fotos.guardar(arquivos);

    const fim = performance.now() + PRAZO_DO_BANCO_MS - gasto;
    const conferirPrazo = () => {
      if (performance.now() > fim) throw new ServiceUnavailableException();
    };
    let confirmando = false;
    let vencedor: string | undefined;
    let falha: unknown;
    try {
      const novo = await this.banco.transaction(async (transacao) => {
        try {
          conferirPrazo();
          await umEnvioPorVez(transacao, contaId);
          // Com a trava, o que os outros envios da conta publicaram já está à vista.
          conferirPrazo();
          vencedor = await this.procurar(contaId, dados.chave, transacao);
          if (vencedor) return;
          conferirPrazo();
          const vaga = await this.limite.proximaVaga(contaId, transacao);
          if (vaga) throw new LimiteAtingido(vaga);

          const anuncioId = await gravar(transacao, contaId, dados, chaves, conferirPrazo);
          await registrarAuditoria(transacao, {
            contaId,
            anuncioId,
            acao: 'anuncio_publicado',
            resultado: 'sucesso',
            codigoDaRequisicao,
          });
          conferirPrazo();
          confirmando = true;
          return anuncioId;
        } catch (erro) {
          falha = erro;
          throw erro;
        }
      });
      if (novo) return novo;
    } catch (erro) {
      // Com o `commit` já pedido, o anúncio pode existir: melhor sobrar uma foto solta que um anúncio sem foto.
      if (confirmando) throw new SemConfirmacao(erro);
      // Quem perdeu a corrida não tem o que confirmar: segue para o anúncio do outro envio.
      if (!vencedor) {
        await this.fotos.apagar(chaves);
        // Com a conexão perdida, o `rollback` também falha, e o Drizzle lança o erro dele no lugar do original.
        throw falha ?? erro;
      }
    }

    // Outro envio com a mesma chave confirmou antes. As fotos dele têm outras chaves no armazenamento.
    await this.fotos.apagar(chaves);
    if (!vencedor) throw new ServiceUnavailableException();
    return vencedor;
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
  chaves: string[],
  conferirPrazo: () => void,
): Promise<string> {
  const { latitude, longitude } = aproximar(dados.localizacao);
  conferirPrazo();
  // As colunas são citadas uma a uma: o ponto recebido e o contato não podem ir junto.
  const [gravado] = await transacao
    .insert(anuncio)
    .values({
      contaId,
      chaveDoEnvio: dados.chave,
      estado: ESTADO_INICIAL,
      publicadoEm: new Date(),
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
      cidade: dados.cidade,
      uf: dados.uf,
      // O Drizzle não manda o SRID, e a coluna o exige.
      localizacaoAproximada: sql`ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)`,
      dataDoOcorrido: dados.dataDoOcorrido,
    })
    .returning({ id: anuncio.id });
  const anuncioId = gravado!.id;

  conferirPrazo();
  await transacao.insert(anuncioFoto).values(chaves.map((chave, i) => ({ anuncioId, ordem: i + 1, chave })));
  conferirPrazo();
  await transacao
    .insert(anuncioContato)
    .values({ anuncioId, nome: dados.contato.nome, whatsapp: dados.contato.whatsapp });
  conferirPrazo();
  return anuncioId;
}
