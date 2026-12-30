import { raioSchema, tipoSchema, type Ponto, type Raio, type Tipo } from '@lost-pets/contracts';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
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
import { COOKIE_DO_PONTO } from '@/anuncios/cookie-do-ponto';
import { lerPontoDePartida } from '@/anuncios/ponto-de-partida';

/** A página e o título dela dividem a mesma consulta. Um ponto que a API recusa vale como nenhum (CA-73). */
const buscarDaVisita = cache(async (tipo?: Tipo, cursor?: string, raio?: Raio, ponto?: Ponto) => {
  const pagina = await buscarLista({ tipo, cursor, raio, ponto });
  if (pagina || !ponto) return { pagina, ponto };
  return { pagina: await buscarLista({ tipo, cursor }), ponto: undefined };
});

/** O mesmo objeto para as duas, ou a consulta seria feita duas vezes. */
const lerPontoDaVisita = cache(async () => lerPontoDePartida((await cookies()).get(COOKIE_DO_PONTO)?.value));

async function lerConsulta(searchParams: PageProps<'/'>['searchParams']) {
  const consulta = await searchParams;
  // Repetido na URL, vale o primeiro.
  const primeiro = (valor?: string | string[]) => (Array.isArray(valor) ? valor[0] : valor);
  const raio = primeiro(consulta.raio);
  return {
    // O cursor quem valida é a API; o tipo e o raio são conferidos aqui porque a tela depende deles.
    tipo: tipoSchema.optional().safeParse(primeiro(consulta.tipo)),
    cursor: primeiro(consulta.cursor),
    // Sem ponto de partida, o raio do link fica: a tela convida a informar o local (CA-73).
    raio: raioSchema.optional().safeParse(raio === undefined ? undefined : Number(raio)),
    ponto: await lerPontoDaVisita(),
  };
}

/** A lista fica com o título do site; a falha e o endereço inválido dizem o que são. */
export async function generateMetadata({ searchParams }: PageProps<'/'>): Promise<Metadata> {
  await connection();
  const { tipo, cursor, raio, ponto } = await lerConsulta(searchParams);
  const visita =
    tipo.success && raio.success
      ? await buscarDaVisita(tipo.data, cursor, raio.data, ponto).catch(() => 'falha' as const)
      : null;
  if (visita === 'falha') return { title: comNomeDoSite(TITULO_DA_FALHA) };
  return visita?.pagina ? {} : { title: comNomeDoSite(TITULO_DO_ENDERECO_INVALIDO) };
}

// O modelo de título do `layout.tsx` não vale para a página do mesmo segmento.
const comNomeDoSite = (titulo: string) => `${titulo} | Lost Pets`;

export default async function Pagina({ searchParams }: PageProps<'/'>) {
  // Montada a cada visita, e nunca no build.
  await connection();
  const { tipo, cursor, raio, ponto } = await lerConsulta(searchParams);
  if (!tipo.success || !raio.success) return <TelaEnderecoInvalido />;
  const visita = await buscarDaVisita(tipo.data, cursor, raio.data, ponto).catch(registrarFalha);
  if (visita === 'falha') return <TelaFalhaDaLista tipo={tipo.data} raio={raio.data} ponto={ponto} cursor={cursor} />;
  if (!visita.pagina) return <TelaEnderecoInvalido />;
  return <TelaLista pagina={visita.pagina} tipo={tipo.data} raio={raio.data} ponto={visita.ponto} cursor={cursor} />;
}
