import type { Metadata } from 'next';
import { TERMOS, TERMOS_NOVOS } from '@/prototype/autenticacao/dados';
import { ESTADOS_DOS_TERMOS, lerDaConsulta } from '@/prototype/autenticacao/rotas';
import { TelaTextoDosTermos } from '@/prototype/autenticacao/telas/tela-texto-dos-termos';

export const metadata: Metadata = { title: 'Termos' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/termos/texto'>) {
  const { versao, aceite } = await searchParams;
  return <TelaTextoDosTermos termos={versao === TERMOS_NOVOS.data ? TERMOS_NOVOS : TERMOS} aceite={aceite ? lerDaConsulta(ESTADOS_DOS_TERMOS, aceite) : undefined} />;
}
