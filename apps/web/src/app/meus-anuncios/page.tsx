import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buscarMeusAnuncios } from '@/anuncios/api-proprio';
import { comPedidos } from '@/contato/api-da-contagem';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import {
  EnderecoDosPropriosInvalido,
  MeusAnunciosNaoCarregaram,
  SemAnuncios,
  TelaMeusAnuncios,
} from '@/publicacao/componentes/tela-meus-anuncios';
import { MEUS_ANUNCIOS } from '@/publicacao/rotas';

export const metadata: Metadata = { title: 'Meus anúncios' };

export default async function Pagina({ searchParams }: PageProps<'/meus-anuncios'>) {
  const conta = await buscarPropriaConta();
  if (conta === 'falha') return <MeusAnunciosNaoCarregaram />;
  const entrar = urlComOrigem(ENTRAR, MEUS_ANUNCIOS);
  if (!conta) redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  if (conta.faltaAceite) redirect(urlComOrigem(TERMOS, MEUS_ANUNCIOS));
  // Repetido na URL, vale o primeiro.
  const { cursor: pedido } = await searchParams;
  const cursor = Array.isArray(pedido) ? pedido[0] : pedido;
  const pagina = await buscarMeusAnuncios(cursor);
  // A sessão ou o aceite podem ter mudado entre as duas consultas.
  if (pagina === 'sem-sessao') redirect(`${entrar}&aviso=sessao-vencida`);
  if (pagina === 'falta-aceite') redirect(urlComOrigem(TERMOS, MEUS_ANUNCIOS));
  if (pagina === 'falha') return <MeusAnunciosNaoCarregaram />;
  if (pagina === 'endereco-invalido') return <EnderecoDosPropriosInvalido />;
  if (pagina.itens.length > 0) return <TelaMeusAnuncios pagina={await comPedidos(pagina)} />;
  // Um cursor além do fim não quer dizer que a conta nunca publicou.
  if (cursor !== undefined) redirect(MEUS_ANUNCIOS);
  return <SemAnuncios />;
}
