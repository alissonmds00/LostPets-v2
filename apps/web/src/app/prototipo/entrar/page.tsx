import type { Metadata } from 'next';
import { ESTADOS_DE_ENTRAR, lerDaConsulta } from '@/prototype/autenticacao/rotas';
import { TelaEntrar } from '@/prototype/autenticacao/telas/tela-entrar';

export const metadata: Metadata = { title: 'Entrar' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/entrar'>) {
  const estado = lerDaConsulta(ESTADOS_DE_ENTRAR, (await searchParams).estado);
  return <TelaEntrar key={estado} estado={estado} />;
}
