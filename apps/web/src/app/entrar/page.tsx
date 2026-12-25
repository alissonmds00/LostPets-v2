import type { Metadata } from 'next';
import { connection } from 'next/server';
import { urlDoLoginComGoogle } from '@/identidade/api';
import { avisoDe } from '@/identidade/avisos';
import { TelaEntrar } from '@/identidade/componentes/tela-entrar';

export const metadata: Metadata = { title: 'Entrar' };

export default async function Pagina({ searchParams }: PageProps<'/entrar'>) {
  await connection();
  const { origem, aviso } = await searchParams;
  // Quem confere se a origem é do site é o retorno do login.
  return <TelaEntrar urlDoGoogle={urlDoLoginComGoogle(primeiro(origem))} aviso={avisoDe(primeiro(aviso))} />;
}

/** Repetido na URL, vale o primeiro. */
const primeiro = (valor: string | string[] | undefined) => (Array.isArray(valor) ? valor[0] : valor);
