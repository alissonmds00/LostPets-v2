import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Secao } from '@/perfil/componentes/secao';
import { irPara } from './rotas';

/** A seção nova é a primeira. As outras são as de hoje, sem ação no protótipo. */
export function Perfil() {
  return (
    <div className="margem-pagina pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Perfil</h1>
      <div className="mt-6 border-t-2 border-tinta lg:mt-10">
        <Secao titulo="Meus anúncios">
          <p className="text-pretty">Veja o estado de cada um, corrija ou encerre.</p>
          <Link href={irPara('lista')} className={`${botao.secundario} mt-4 w-full sm:w-auto sm:min-w-52`}>
            Ver meus anúncios
          </Link>
        </Secao>
        <div inert>
          <Secao titulo="Nome">
            <p className="font-semibold">Marina Albuquerque</p>
            <Parada>Alterar nome</Parada>
          </Secao>
          <Secao titulo="E-mail">
            <p className="font-semibold">marina@exemplo.test</p>
            <p className="mt-1 text-pretty text-tinta-suave">
              Vem da sua conta do Google e não é alterado aqui. Ele só aparece para você.
            </p>
          </Secao>
          <Secao titulo="Sair da conta">
            <p>Ao sair daqui, a conta continua aberta nos outros aparelhos.</p>
            <Parada>Sair</Parada>
          </Secao>
        </div>
      </div>
    </div>
  );
}

function Parada({ children }: { children: string }) {
  return <span className={`${botao.secundario} mt-4 w-full sm:w-auto sm:min-w-52`}>{children}</span>;
}
