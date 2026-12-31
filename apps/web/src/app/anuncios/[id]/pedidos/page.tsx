import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { buscarParaEncerrar } from '@/anuncios/api-proprio';
import { buscarQuemPediu } from '@/contato/api-de-quem-pediu';
import { QuemPediuDeOutraConta, QuemPediuNaoCarregou, TelaQuemPediu } from '@/contato/componentes/tela-quem-pediu';
import { urlDeQuemPediu } from '@/contato/rotas';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';

export const metadata: Metadata = { title: 'Quem pediu o contato' };

/** Exige sessão e aceite, como editar, e volta para cá depois. */
export default async function Pagina({ params }: PageProps<'/anuncios/[id]/pedidos'>) {
  const { id } = await params;
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <QuemPediuNaoCarregou id={id} />;
  const entrar = urlComOrigem(ENTRAR, urlDeQuemPediu(id));
  if (!conta) redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, urlDeQuemPediu(id)));
  const [anuncio, pagina] = await Promise.all([buscarParaEncerrar(id), buscarQuemPediu(id)]);
  if (anuncio === 'nao-existe' || pagina === 'nao-existe') notFound();
  if (anuncio === 'de-outra-conta' || pagina === 'de-outra-conta') return <QuemPediuDeOutraConta />;
  // A sessão ou o aceite podem ter mudado entre as consultas.
  if (pagina === 'sem-sessao') redirect(`${entrar}&aviso=sessao-vencida`);
  if (pagina === 'falta-aceite') redirect(urlComOrigem(TERMOS, urlDeQuemPediu(id)));
  if (anuncio === 'falha' || pagina === 'falha') return <QuemPediuNaoCarregou id={id} />;
  return <TelaQuemPediu anuncio={anuncio} pagina={pagina} />;
}
