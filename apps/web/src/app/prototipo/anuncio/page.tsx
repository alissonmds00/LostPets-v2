import type { Metadata } from 'next';
import { ESTADOS_DO_ANUNCIO, lerEstado } from '@/publicacao/mocks/rotas';
import { TelaAnuncio } from '@/publicacao/mocks/telas/tela-anuncio';

export const metadata: Metadata = { title: 'Rex fugiu durante os fogos na Savassi' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/anuncio'>) {
  const estado = lerEstado(ESTADOS_DO_ANUNCIO, (await searchParams).estado);
  return <TelaAnuncio key={estado} estado={estado} agora={new Date()} />;
}
