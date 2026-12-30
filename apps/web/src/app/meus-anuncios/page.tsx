import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buscarMeusAnuncios } from '@/anuncios/api-proprio';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { MeusAnunciosNaoCarregaram, SemAnuncios, TelaMeusAnuncios } from '@/publicacao/componentes/tela-meus-anuncios';
import { MEUS_ANUNCIOS } from '@/publicacao/rotas';

export const metadata: Metadata = { title: 'Meus anúncios' };

export default async function Pagina() {
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <MeusAnunciosNaoCarregaram />;
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, MEUS_ANUNCIOS);
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, MEUS_ANUNCIOS));
  const anuncios = await buscarMeusAnuncios();
  if (anuncios === 'falha') return <MeusAnunciosNaoCarregaram />;
  return anuncios.length > 0 ? <TelaMeusAnuncios anuncios={anuncios} /> : <SemAnuncios />;
}
