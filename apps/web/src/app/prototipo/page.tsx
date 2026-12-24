import type { Metadata } from 'next';
import { TelaIndice } from '@/prototype/autenticacao/telas/tela-indice';

export const metadata: Metadata = { title: 'Protótipo da autenticação' };

export default function Pagina() {
  return <TelaIndice />;
}
