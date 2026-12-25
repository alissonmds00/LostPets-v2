import type { Metadata } from 'next';
import { buscarPropriaConta } from '@/identidade/api';
import { enderecoDeRetorno } from '@/identidade/endereco-de-retorno';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { TelaTextoDosTermos } from '@/termos/componentes/tela-texto-dos-termos';

export const metadata: Metadata = { title: 'Termos' };

export default async function Pagina({ searchParams }: PageProps<'/termos/texto'>) {
  const { origem } = await searchParams;
  const conta = await buscarPropriaConta();
  // Só quem ainda precisa responder volta aos termos, com a origem que veio de lá (CA-24).
  const responderEm =
    conta && conta !== 'falha' && conta.faltaAceite
      ? // Repetida na URL, vale a primeira.
        urlComOrigem(TERMOS, enderecoDeRetorno(Array.isArray(origem) ? origem[0] : origem))
      : undefined;
  return <TelaTextoDosTermos responderEm={responderEm} />;
}
