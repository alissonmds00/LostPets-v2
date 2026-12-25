import type { Metadata } from 'next';
import { ESTADOS_DOS_TERMOS, lerEstado } from '@/publicacao/mocks/rotas';
import { TelaTermos } from '@/publicacao/mocks/telas/tela-termos';

export const metadata: Metadata = { title: 'Termos' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/termos'>) {
  const estado = lerEstado(ESTADOS_DOS_TERMOS, (await searchParams).estado);
  return <TelaTermos key={estado} estado={estado} />;
}
