import type { Metadata } from 'next';
import { connection } from 'next/server';
import { TelaNaoEncontrada } from '@/anuncios/componentes/tela-nao-encontrada';

export const metadata: Metadata = { title: 'Página não encontrada' };

/** Todo endereço sem rota. Sem `connection()`, o build a geraria pronta, com a faixa de demonstração fixa. */
export default async function NaoEncontrada() {
  await connection();
  return <TelaNaoEncontrada />;
}
