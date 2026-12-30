import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { buscarParaEncerrar } from '@/anuncios/api-proprio';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { AnuncioNaoAbriu } from '@/publicacao/componentes/tela-editar';
import { TelaEncerrar } from '@/publicacao/componentes/tela-encerrar';
import { urlDeEncerrar } from '@/publicacao/rotas';

export const metadata: Metadata = { title: 'Encerrar anúncio' };

/** Exige sessão e aceite, como editar, e volta para cá depois. O contato não vai ao navegador. */
export default async function Pagina({ params }: PageProps<'/anuncios/[id]/encerrar'>) {
  const { id } = await params;
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <AnuncioNaoAbriu href={urlDeEncerrar(id)} />;
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, urlDeEncerrar(id));
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, urlDeEncerrar(id)));
  const anuncio = await buscarParaEncerrar(id);
  if (anuncio === 'falha') return <AnuncioNaoAbriu href={urlDeEncerrar(id)} />;
  // Encerrar vale nos mesmos estados que editar.
  if (anuncio === 'nao-existe' || anuncio === 'de-outra-conta' || !anuncio.podeEditar) notFound();
  return <TelaEncerrar anuncio={anuncio} />;
}
