import type { Metadata } from 'next';
import { ESTADOS_DA_LISTA, lerEstado } from '@/publicacao/mocks/rotas';
import { TelaLista } from '@/publicacao/mocks/telas/tela-lista';

export const metadata: Metadata = { title: 'Lista' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/lista'>) {
  const estado = lerEstado(ESTADOS_DA_LISTA, (await searchParams).estado);
  return <TelaLista key={estado} estado={estado} agora={new Date()} />;
}
