import type { Metadata } from 'next';
import { connection } from 'next/server';
import { urlDoLoginComGoogle } from '@/identidade/api';
import { TelaEntrar } from '@/identidade/componentes/tela-entrar';

export const metadata: Metadata = { title: 'Entrar' };

export default async function Pagina({ searchParams }: PageProps<'/entrar'>) {
  await connection();
  const { origem } = await searchParams;
  // Repetida na URL, vale a primeira. Quem confere se ela é do site é o retorno do login.
  return <TelaEntrar urlDoGoogle={urlDoLoginComGoogle(Array.isArray(origem) ? origem[0] : origem)} />;
}
