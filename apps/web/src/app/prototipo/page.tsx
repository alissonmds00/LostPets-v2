import type { Metadata } from 'next';
import { TelaIndice } from '@/publicacao/mocks/telas/tela-indice';

export const metadata: Metadata = { title: 'Protótipo da publicação de anúncio' };

export default function Pagina() {
  return <TelaIndice />;
}
