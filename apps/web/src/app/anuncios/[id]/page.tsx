import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { registrarFalha } from '@/anuncios/api';
import { buscarDetalhe } from '@/anuncios/api-detalhe';
import { buscarSeuAnuncio } from '@/anuncios/api-proprio';
import { TITULO_DA_FALHA } from '@/anuncios/componentes/falha-ao-carregar';
import { TelaDetalhe, TelaFalhaDoDetalhe } from '@/anuncios/componentes/tela-detalhe';
import { TITULO_INDISPONIVEL } from '@/anuncios/componentes/tela-indisponivel';
import { buscarContagem } from '@/contato/api-da-contagem';

// Sem `loading.tsx` aqui ou acima: a resposta começaria com 200 antes do `notFound()` (CA-08).
/**
 * Título da aba e prévia do link compartilhado (CA-11). Anúncio indisponível não expõe dado algum, e o que não
 * veio, nenhum.
 */
export async function generateMetadata({ params }: PageProps<'/anuncios/[id]'>): Promise<Metadata> {
  await connection();
  const anuncio = await buscarDetalhe((await params).id).catch(() => 'falha' as const);
  if (anuncio === 'falha') return { title: TITULO_DA_FALHA };
  if (!anuncio) return { title: TITULO_INDISPONIVEL };
  // A prévia nunca leva foto coberta; sem outra, só o título (CA-98).
  const images = anuncio.fotos.find(({ coberta }) => !coberta)?.url;
  return { title: anuncio.titulo, openGraph: { title: anuncio.titulo, images } };
}

export default async function Pagina({ params }: PageProps<'/anuncios/[id]'>) {
  await connection();
  const { id } = await params;
  const anuncio = await buscarDetalhe(id).catch(registrarFalha);
  if (anuncio === 'falha') return <TelaFalhaDoDetalhe id={id} />;
  if (!anuncio) notFound();
  const seu = await buscarSeuAnuncio(anuncio.id);
  const pedidos = seu ? (await buscarContagem([anuncio.id]))[anuncio.id] : undefined;
  return <TelaDetalhe anuncio={anuncio} seu={seu && { ...seu, pedidos }} />;
}
