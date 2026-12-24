import type { Metadata } from 'next';
import { ESTADOS_DOS_TERMOS, lerDaConsulta } from '@/prototype/autenticacao/rotas';
import { TelaTermos } from '@/prototype/autenticacao/telas/tela-termos';

export const metadata: Metadata = { title: 'Aceite dos termos' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/termos'>) {
  const estado = lerDaConsulta(ESTADOS_DOS_TERMOS, (await searchParams).estado);
  return <TelaTermos key={estado} estado={estado} />;
}
