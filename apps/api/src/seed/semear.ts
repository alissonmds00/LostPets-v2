import { PutObjectCommand } from '@aws-sdk/client-s3';
import { and, eq, gt, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { z } from 'zod';
import { anuncio, anuncioContato, anuncioFoto } from '../anuncios/esquema.js';
import { criarClienteS3, type Armazenamento } from '../armazenamento/armazenamento.js';
import { conta } from '../identidade/esquema.js';
import { CONTA_DOS_EXEMPLOS } from './conta-dos-exemplos.js';
import { EXEMPLOS, type Exemplo } from './exemplos.js';

// O mesmo caminho relativo vale a partir de `src/seed` e de `dist/seed`: o build não copia as fotos.
const PASTA_DAS_FOTOS = resolve(import.meta.dirname, '../../src/seed/fotos');

/** A ordem das entradas de um anúncio é a ordem das fotos dele; a primeira é a principal. */
const manifestoSchema = z.array(
  z.object({
    arquivo: z.string().regex(/^[\w-]+\.jpg$/),
    anuncio: z.string(),
    origem: z.string().min(1),
    licenca: z.string().min(1),
  }),
);

const chaveDaFoto = (arquivo: string) => `seed/${arquivo}`;

/**
 * Grava os exemplos com datas relativas a `hoje`. Ids, chaves e contatos são fixos:
 * repetir atualiza os mesmos registros e arquivos.
 */
export async function semear({
  urlDoBanco,
  armazenamento,
  hoje,
}: {
  urlDoBanco: string;
  armazenamento: Armazenamento;
  hoje: Date;
}): Promise<void> {
  const manifesto = manifestoSchema.parse(
    JSON.parse(await readFile(resolve(PASTA_DAS_FOTOS, 'manifesto.json'), 'utf8')),
  );

  // As fotos sobem antes: nenhum anúncio gravado aponta para um arquivo que não existe.
  const s3 = criarClienteS3(armazenamento);
  for (const { arquivo } of manifesto) {
    await s3.send(
      new PutObjectCommand({
        Bucket: armazenamento.bucket,
        Key: chaveDaFoto(arquivo),
        Body: await readFile(resolve(PASTA_DAS_FOTOS, arquivo)),
        ContentType: 'image/jpeg',
      }),
    );
  }

  const conexao = new pg.Client({ connectionString: urlDoBanco });
  await conexao.connect();
  try {
    await drizzle(conexao).transaction(async (tx) => {
      // A migration já a criou: só falta se alguém a apagou.
      await tx
        .insert(conta)
        .values({ ...CONTA_DOS_EXEMPLOS, emailVerificado: false, criadaEm: hoje, atualizadaEm: hoje })
        .onConflictDoNothing();

      for (const [indice, exemplo] of EXEMPLOS.entries()) {
        const numero = String(indice + 1).padStart(4, '0');
        const id = `019b4d00-0000-7000-8000-00000000${numero}`;
        const linha = linhaDoAnuncio(exemplo, hoje);
        await tx
          .insert(anuncio)
          .values({ id, ...linha })
          .onConflictDoUpdate({ target: anuncio.id, set: linha });

        // O DDD 00 não existe: ninguém escreve para o número de um desconhecido (CA-85).
        const contato = { nome: `Anunciante de exemplo ${indice + 1}`, whatsapp: `+550090000${numero}` };
        await tx
          .insert(anuncioContato)
          .values({ anuncioId: id, ...contato })
          .onConflictDoUpdate({ target: anuncioContato.anuncioId, set: contato });

        const fotos = manifesto.filter((foto) => foto.anuncio === exemplo.slug);
        if (fotos.length === 0) throw new Error(`Anúncio de exemplo sem foto no manifesto: ${exemplo.slug}`);
        for (const [posicao, { arquivo }] of fotos.entries()) {
          const chave = chaveDaFoto(arquivo);
          await tx
            .insert(anuncioFoto)
            // Exemplo conta como verificado (CA-109).
            .values({ anuncioId: id, ordem: posicao + 1, chave, verificacao: 'aprovada' })
            .onConflictDoUpdate({ target: [anuncioFoto.anuncioId, anuncioFoto.ordem], set: { chave, verificacao: 'aprovada' } });
        }
        await tx.delete(anuncioFoto).where(and(eq(anuncioFoto.anuncioId, id), gt(anuncioFoto.ordem, fotos.length)));
      }
    });
  } finally {
    await conexao.end();
  }
}

function linhaDoAnuncio(exemplo: Exemplo, hoje: Date) {
  const { slug: _, estado = 'ativo', latitude, longitude, publicadoHa, ocorridoHa, encerramento, ...campos } = exemplo;
  const haDias = (dias: number) => new Date(hoje.getTime() - dias * 86_400_000);
  return {
    ...campos,
    estado,
    desfecho: encerramento?.desfecho ?? null,
    encerradoEm: encerramento ? haDias(encerramento.ha) : null,
    contaId: CONTA_DOS_EXEMPLOS.id,
    origemDoPonto: 'aparelho' as const,
    // Campo ausente vira NULL também na atualização.
    nome: campos.nome ?? null,
    sexo: campos.sexo ?? null,
    porte: campos.porte ?? null,
    cor: campos.cor ?? null,
    pontoDeReferencia: campos.pontoDeReferencia ?? null,
    localizacaoAproximada: sql`ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)`,
    publicadoEm: haDias(publicadoHa),
    dataDoOcorrido: ocorridoHa === undefined ? null : diaEmSaoPaulo(haDias(ocorridoHa)),
  };
}

/** `AAAA-MM-DD`. */
function diaEmSaoPaulo(instante: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(instante);
}
