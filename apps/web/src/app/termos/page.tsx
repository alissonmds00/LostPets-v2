import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { buscarPropriaConta, temCookieDeSessao } from '@/identidade/api';
import { enderecoDeRetorno } from '@/identidade/endereco-de-retorno';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { TelaTermos } from '@/termos/componentes/tela-termos';

export const metadata: Metadata = { title: 'Termos' };

export default async function Pagina({ searchParams }: PageProps<'/termos'>) {
  const { origem: recebida, aviso } = await searchParams;
  // Repetida na URL, vale a primeira.
  const origem = enderecoDeRetorno(Array.isArray(recebida) ? recebida[0] : recebida);
  const conta = await buscarPropriaConta();
  if (conta === 'falha') {
    return (
      <Moldura>
        <div className="margem-pagina">
          <Recado
            titulo="Não foi possível abrir os termos agora"
            texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
            acao={<TentarDeNovo href={urlComOrigem(TERMOS, origem)} />}
          />
        </div>
      </Moldura>
    );
  }
  if (!conta) {
    const entrar = urlComOrigem(ENTRAR, origem);
    redirect((await temCookieDeSessao()) ? `${entrar}&aviso=sessao-vencida` : entrar);
  }
  if (!conta.faltaAceite) redirect(origem);
  return (
    <TelaTermos jaAceitouAntes={conta.jaAceitouAntes} mudouNaLeitura={aviso === 'versao-mudou'} origem={origem} />
  );
}
