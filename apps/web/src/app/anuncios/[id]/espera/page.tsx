import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { buscarParaEsperar } from '@/anuncios/api-proprio';
import { Moldura } from '@/anuncios/componentes/moldura';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { Espera } from '@/publicacao/componentes/espera';
import { AnuncioDeOutraConta, AnuncioNaoAbriu } from '@/publicacao/componentes/tela-editar';
import { urlDaEspera } from '@/publicacao/rotas';

export const metadata: Metadata = { title: 'Conferência das fotos' };

/** Exige sessão e aceite, como editar, e volta para cá depois. */
export default async function Pagina({ params }: PageProps<'/anuncios/[id]/espera'>) {
  const { id } = await params;
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <AnuncioNaoAbriu href={urlDaEspera(id)} />;
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, urlDaEspera(id));
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, urlDaEspera(id)));
  const anuncio = await buscarParaEsperar(id);
  if (anuncio === 'falha') return <AnuncioNaoAbriu href={urlDaEspera(id)} />;
  if (anuncio === 'nao-existe') notFound();
  if (anuncio === 'de-outra-conta') return <AnuncioDeOutraConta id={id} />;
  return (
    <Moldura>
      <Espera id={id} anuncio={anuncio} />
    </Moldura>
  );
}
