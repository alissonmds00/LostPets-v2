import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarPermissao } from '@/publicacao/api';
import { FormularioNaoAbriu, PublicarNoLimite, TelaPublicar } from '@/publicacao/componentes/tela-publicar';
import { marcaDaConta } from '@/publicacao/marca-da-conta';
import { PUBLICAR } from '@/publicacao/rotas';
import { tamanhoMaximoDaFoto } from '@/publicacao/tamanho-da-foto';

export const metadata: Metadata = { title: 'Publicar anúncio' };

/**
 * Exige sessão e aceite, e quem passa por Entrar ou pelos termos volta para cá (CA-38). Quem chegou ao limite sabe antes
 * de preencher (CA-40).
 */
export default async function Pagina() {
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <FormularioNaoAbriu />;
  if (!conta) {
    const aviso = (await temCookieDeSessao()) ? 'sessao-vencida' : 'para-publicar';
    redirect(`${urlComOrigem(ENTRAR, PUBLICAR)}&aviso=${aviso}`);
  }
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, PUBLICAR));
  const permissao = await buscarPermissao();
  if (permissao === 'falha') return <FormularioNaoAbriu />;
  if (!permissao.podePublicar) {
    return <PublicarNoLimite proximaVaga={permissao.proximaVaga} limite={permissao.limite} />;
  }
  const marca = marcaDaConta(conta.email);
  return <TelaPublicar nomeDaConta={conta.nome} marca={marca} tamanhoMaximoDaFoto={tamanhoMaximoDaFoto()} />;
}
