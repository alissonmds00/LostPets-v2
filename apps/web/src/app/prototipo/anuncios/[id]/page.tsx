import type { Metadata } from 'next';
import { obter } from '@/prototype/listagem-publica/consulta';
import { TelaDetalhe } from '@/prototype/listagem-publica/telas/tela-detalhe';

type Props = PageProps<'/prototipo/anuncios/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const anuncio = obter((await params).id);
  return { title: anuncio?.titulo ?? 'Anúncio não disponível' };
}

export default async function Pagina({ params, searchParams }: Props) {
  return <TelaDetalhe id={(await params).id} consulta={await searchParams} />;
}
