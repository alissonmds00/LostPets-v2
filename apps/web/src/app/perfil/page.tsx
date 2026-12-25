import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, PERFIL, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { PerfilNaoCarregou, TelaPerfil } from '@/perfil/componentes/tela-perfil';

export const metadata: Metadata = { title: 'Perfil' };

export default async function Pagina() {
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <PerfilNaoCarregou />;
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, PERFIL);
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, PERFIL));
  return <TelaPerfil nome={conta.nome} email={conta.email} />;
}
