import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { buscarPropriaConta } from '@/identidade/api';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarFila } from '@/moderacao/api';
import { EnderecoDaFilaInvalido, FilaNaoCarregou, TelaDaFila } from '@/moderacao/componentes/tela-da-fila';
import { MODERACAO, urlDaModeracao } from '@/moderacao/rotas';

async function consultar(searchParams: PageProps<'/moderacao'>['searchParams']) {
  // Repetido na URL, vale o primeiro.
  const { cursor: pedido } = await searchParams;
  const cursor = Array.isArray(pedido) ? pedido[0] : pedido;
  const fila = await buscarFila(cursor);
  if (fila === 'nao-existe') notFound();
  // Sem a fila, é a conta que diz quem não pode saber que a página existe.
  if (fila === 'falha') {
    const conta = await buscarPropriaConta();
    if (conta !== 'falha' && !conta?.administrador) notFound();
  }
  return { cursor, fila };
}

/** O título também não pode dizer que a página existe (CA-104). */
export async function generateMetadata({ searchParams }: PageProps<'/moderacao'>): Promise<Metadata> {
  await consultar(searchParams);
  return { title: 'Anúncios para decidir' };
}

export default async function Pagina({ searchParams }: PageProps<'/moderacao'>) {
  const { cursor, fila } = await consultar(searchParams);
  if (fila === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  if (fila === 'falha') return <FilaNaoCarregou href={urlDaModeracao(cursor)} />;
  if (fila === 'endereco-invalido') return <EnderecoDaFilaInvalido />;
  // Um cursor além do fim não quer dizer que a fila está vazia.
  if (fila.itens.length === 0 && cursor !== undefined) redirect(MODERACAO);
  return <TelaDaFila pagina={fila} cursor={cursor} />;
}
