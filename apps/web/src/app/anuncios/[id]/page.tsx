import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { buscarDetalhe } from '@/anuncios/api-detalhe';
import { TelaDetalhe } from '@/anuncios/componentes/tela-detalhe';

// Sem `loading.tsx` aqui ou acima: a resposta começaria com 200 antes do `notFound()` (CA-08).
/** Prévia do link compartilhado (CA-11). Anúncio indisponível não expõe dado algum. */
export async function generateMetadata({ params }: PageProps<'/anuncios/[id]'>): Promise<Metadata> {
  const anuncio = await buscarDetalhe((await params).id);
  if (!anuncio) return {};
  return { openGraph: { title: anuncio.titulo, images: anuncio.fotos[0] } };
}

export default async function Pagina({ params }: PageProps<'/anuncios/[id]'>) {
  await connection();
  const anuncio = await buscarDetalhe((await params).id);
  if (!anuncio) notFound();
  return <TelaDetalhe anuncio={anuncio} />;
}
