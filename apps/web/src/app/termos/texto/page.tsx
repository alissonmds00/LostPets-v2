import type { Metadata } from 'next';
import { connection } from 'next/server';
import { TelaTextoDosTermos } from '@/termos/componentes/tela-texto-dos-termos';

export const metadata: Metadata = { title: 'Termos' };

export default async function Pagina() {
  // O cabeçalho e a faixa de demonstração dependem do pedido e do ambiente.
  await connection();
  return <TelaTextoDosTermos />;
}
