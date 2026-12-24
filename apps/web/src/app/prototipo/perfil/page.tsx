import type { Metadata } from 'next';
import { ESTADOS_DO_PERFIL, lerDaConsulta } from '@/prototype/autenticacao/rotas';
import { TelaPerfil } from '@/prototype/autenticacao/telas/tela-perfil';

export const metadata: Metadata = { title: 'Perfil' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/perfil'>) {
  const estado = lerDaConsulta(ESTADOS_DO_PERFIL, (await searchParams).estado);
  return <TelaPerfil key={estado} estado={estado} />;
}
