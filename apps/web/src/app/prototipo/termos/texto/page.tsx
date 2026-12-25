import type { Metadata } from 'next';
import { TelaTextoDosTermos } from '@/publicacao/mocks/telas/tela-termos';

export const metadata: Metadata = { title: 'Termos do Lost Pets' };

export default function Pagina() {
  return <TelaTextoDosTermos />;
}
