import type { Metadata } from 'next';
import { ESTADOS_DE_ENTRAR, lerEstado } from '@/publicacao/mocks/rotas';
import { TelaEntrar } from '@/publicacao/mocks/telas/tela-entrar';

export const metadata: Metadata = { title: 'Entrar' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/entrar'>) {
  const estado = lerEstado(ESTADOS_DE_ENTRAR, (await searchParams).estado);
  return <TelaEntrar key={estado} estado={estado} />;
}
