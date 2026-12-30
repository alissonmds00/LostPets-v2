import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { buscarParaEditar } from '@/anuncios/api-proprio';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { AnuncioDeOutraConta, AnuncioForaDoAr, AnuncioNaoAbriu, TelaEditar } from '@/publicacao/componentes/tela-editar';
import { urlDeEditar } from '@/publicacao/rotas';
import { tamanhoMaximoDaFoto } from '@/publicacao/tamanho-da-foto';

export const metadata: Metadata = { title: 'Editar anúncio' };

/**
 * Exige sessão e aceite, como publicar, e volta para cá depois. O contato vai ao navegador só nesta página, e só quando
 * a API reconhece o anunciante e o anúncio pode ser editado.
 */
export default async function Pagina({ params }: PageProps<'/anuncios/[id]/editar'>) {
  const { id } = await params;
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <AnuncioNaoAbriu href={urlDeEditar(id)} />;
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, urlDeEditar(id));
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, urlDeEditar(id)));
  const anuncio = await buscarParaEditar(id);
  if (anuncio === 'falha') return <AnuncioNaoAbriu href={urlDeEditar(id)} />;
  if (anuncio === 'nao-existe') notFound();
  if (anuncio === 'de-outra-conta') return <AnuncioDeOutraConta id={id} />;
  if (!anuncio.podeEditar) return <AnuncioForaDoAr estado={anuncio.estado} />;
  return <TelaEditar anuncio={anuncio} tamanhoMaximoDaFoto={tamanhoMaximoDaFoto()} />;
}
