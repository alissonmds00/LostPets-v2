import { tipoSchema, type Tipo } from '@lost-pets/contracts';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { cache } from 'react';
import { buscarLista, registrarFalha } from '@/anuncios/api';
import { TITULO_DA_FALHA } from '@/anuncios/componentes/falha-ao-carregar';
import {
  TITULO_DO_ENDERECO_INVALIDO,
  TelaEnderecoInvalido,
  TelaFalhaDaLista,
  TelaLista,
} from '@/anuncios/componentes/tela-lista';

/** A página e o título dela dividem a mesma consulta. */
const buscarDaVisita = cache((tipo?: Tipo, cursor?: string) => buscarLista({ tipo, cursor }));

async function lerConsulta(searchParams: PageProps<'/'>['searchParams']) {
  const consulta = await searchParams;
  // Repetido na URL, vale o primeiro.
  const primeiro = (valor?: string | string[]) => (Array.isArray(valor) ? valor[0] : valor);
  // O cursor quem valida é a API; o tipo é conferido aqui porque a tela depende dele.
  return { tipo: tipoSchema.optional().safeParse(primeiro(consulta.tipo)), cursor: primeiro(consulta.cursor) };
}

/** A lista fica com o título do site; a falha e o endereço inválido dizem o que são. */
export async function generateMetadata({ searchParams }: PageProps<'/'>): Promise<Metadata> {
  await connection();
  const { tipo, cursor } = await lerConsulta(searchParams);
  const pagina = tipo.success ? await buscarDaVisita(tipo.data, cursor).catch(() => 'falha' as const) : null;
  if (pagina === 'falha') return { title: comNomeDoSite(TITULO_DA_FALHA) };
  return pagina ? {} : { title: comNomeDoSite(TITULO_DO_ENDERECO_INVALIDO) };
}

// O modelo de título do `layout.tsx` não vale para a página do mesmo segmento.
const comNomeDoSite = (titulo: string) => `${titulo} | Lost Pets`;

export default async function Pagina({ searchParams }: PageProps<'/'>) {
  // Montada a cada visita, e nunca no build.
  await connection();
  const { tipo, cursor } = await lerConsulta(searchParams);
  if (!tipo.success) return <TelaEnderecoInvalido />;
  const pagina = await buscarDaVisita(tipo.data, cursor).catch(registrarFalha);
  if (pagina === 'falha') return <TelaFalhaDaLista tipo={tipo.data} cursor={cursor} />;
  if (!pagina) return <TelaEnderecoInvalido />;
  return <TelaLista pagina={pagina} tipo={tipo.data} cursor={cursor} />;
}
