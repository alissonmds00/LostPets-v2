import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buscarPropriaConta, temCookieDeSessao, urlDoLoginComGoogle } from '@/identidade/api';
import { ENTRAR, PERFIL, PERFIL_NA_SENHA, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { PerfilNaoCarregou, TelaPerfil } from '@/perfil/componentes/tela-perfil';

export const metadata: Metadata = { title: 'Perfil' };

export default async function Pagina({ searchParams }: PageProps<'/perfil'>) {
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <PerfilNaoCarregou />;
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, PERFIL);
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, PERFIL));
  return (
    <TelaPerfil
      conta={conta}
      urlDoGoogle={urlDoLoginComGoogle(PERFIL_NA_SENHA)}
      definirSenha={(await searchParams).abrir === 'senha'}
    />
  );
}
