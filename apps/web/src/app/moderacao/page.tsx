import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarFila } from '@/moderacao/api';
import { TelaDaFila } from '@/moderacao/componentes/tela-da-fila';
import { MODERACAO } from '@/moderacao/rotas';

/** O título também não pode dizer que a página existe (CA-104). */
export async function generateMetadata(): Promise<Metadata> {
  if ((await buscarFila()) === 'nao-existe') notFound();
  return { title: 'Anúncios para decidir' };
}

export default async function Pagina() {
  const fila = await buscarFila();
  if (fila === 'nao-existe') notFound();
  if (fila === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  return <TelaDaFila itens={fila.itens} />;
}
