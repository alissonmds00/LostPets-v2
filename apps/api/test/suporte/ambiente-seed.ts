// Operações do harness ligadas ao seed (CA-15).
import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { inject } from 'vitest';
import { criarClienteS3 } from '../../src/armazenamento/armazenamento.js';
import { semear } from '../../src/seed/semear.js';
import type { Ambiente, ContextoDoAmbiente } from './ambiente.js';

type OperacoesDoSeed = Pick<Ambiente, 'executarSeed' | 'contarGravados' | 'listarGravados'>;

export function operacoesDoSeed({ urlDoBanco, banco }: ContextoDoAmbiente): OperacoesDoSeed {
  const armazenamento = inject('armazenamento');
  const s3 = criarClienteS3(armazenamento);

  return {
    async executarSeed(opcoes) {
      await semear({ urlDoBanco, armazenamento, hoje: opcoes?.hoje ?? new Date() });
    },

    async contarGravados() {
      const { rows } = await banco.query<{ anuncios: number; contatos: number; fotos: number }>(
        `SELECT (SELECT count(*)::int FROM anuncio) AS anuncios,
                (SELECT count(*)::int FROM anuncio_contato) AS contatos,
                (SELECT count(*)::int FROM anuncio_foto) AS fotos`,
      );
      // Uma página (até 1000 chaves) sobra para os exemplos.
      const { KeyCount } = await s3.send(new ListObjectsV2Command({ Bucket: armazenamento.bucket }));
      return { ...rows[0]!, arquivos: KeyCount ?? 0 };
    },

    async listarGravados() {
      const { rows } = await banco.query<{
        id: string;
        fotos: number;
        publicado_em: Date;
        data_do_ocorrido: string | null;
      }>(
        `SELECT a.id, count(f.id)::int AS fotos, a.publicado_em, a.data_do_ocorrido::text
           FROM anuncio a LEFT JOIN anuncio_foto f ON f.anuncio_id = a.id
          GROUP BY a.id`,
      );
      return rows.map((linha) => ({
        id: linha.id,
        fotos: linha.fotos,
        publicadoEm: linha.publicado_em.toISOString(),
        dataDoOcorrido: linha.data_do_ocorrido,
      }));
    },
  };
}
