import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { FormularioNaoAbriu, TelaPublicar } from '@/publicacao/componentes/tela-publicar';
import { PUBLICAR } from '@/publicacao/rotas';

export const metadata: Metadata = { title: 'Publicar anúncio' };

/** Exige sessão e aceite, e quem passa por Entrar ou pelos termos volta para cá (CA-38). */
export default async function Pagina() {
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <FormularioNaoAbriu />;
  if (!conta) {
    const aviso = (await temCookieDeSessao()) ? 'sessao-vencida' : 'para-publicar';
    redirect(`${urlComOrigem(ENTRAR, PUBLICAR)}&aviso=${aviso}`);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, PUBLICAR));
  return <TelaPublicar nomeDaConta={conta.nome} />;
}
