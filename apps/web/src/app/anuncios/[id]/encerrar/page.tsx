import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { buscarParaEncerrar } from '@/anuncios/api-proprio';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { AnuncioNaoAbriu } from '@/publicacao/componentes/tela-editar';
import {
  EncerrarDeOutraConta,
  JaEncerrado,
  TelaEncerrar,
  telaDoQueNaoSeEncerra,
} from '@/publicacao/componentes/tela-encerrar';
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
  if (anuncio === 'nao-existe') notFound();
  if (anuncio === 'de-outra-conta') return <EncerrarDeOutraConta />;
  if (anuncio.estado === 'encerrado') {
    const { desfecho, encerradoEm } = anuncio;
    if (!desfecho || !encerradoEm) return <AnuncioNaoAbriu href={urlDeEncerrar(id)} />;
    return <JaEncerrado desfecho={desfecho} encerradoEm={encerradoEm} />;
  }
  // Encerrar vale nos mesmos estados que editar.
  if (!anuncio.podeEditar) return telaDoQueNaoSeEncerra(anuncio.estado) || notFound();
  return <TelaEncerrar anuncio={anuncio} />;
}
