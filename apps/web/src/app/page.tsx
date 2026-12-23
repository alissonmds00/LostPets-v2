import { connection } from 'next/server';
import { buscarLista } from '@/anuncios/api';
import { TelaLista } from '@/anuncios/componentes/tela-lista';

export default async function Pagina({ searchParams }: PageProps<'/'>) {
  // Montada a cada visita, e nunca no build.
  await connection();
  const { cursor: valor } = await searchParams;
  // Repetido na URL, vale o primeiro.
  const cursor = Array.isArray(valor) ? valor[0] : valor;
  return <TelaLista pagina={await buscarLista({ cursor })} cursor={cursor} />;
}
