import type { Metadata } from 'next';
import { CONTAS_DO_ANUNCIO, lerDaConsulta } from '@/prototype/autenticacao/rotas';
import { TelaAnuncio } from '@/prototype/autenticacao/telas/tela-anuncio';

export const metadata: Metadata = { title: 'Rex fugiu durante os fogos na Savassi' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/anuncio'>) {
  const conta = lerDaConsulta(CONTAS_DO_ANUNCIO, (await searchParams).conta);
  return <TelaAnuncio key={conta} conta={conta} />;
}
