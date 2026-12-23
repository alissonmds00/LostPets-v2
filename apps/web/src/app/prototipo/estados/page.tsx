import type { Metadata } from 'next';
import { TelaEstados } from '@/prototype/listagem-publica/telas/tela-estados';

export const metadata: Metadata = { title: 'Estados das telas' };

export default function Pagina() {
  return <TelaEstados />;
}
