import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TITULO_DO_ENDERECO_INVALIDO } from '@/anuncios/componentes/tela-lista';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import type { PaginaComPedidos } from '@/contato/api-da-contagem';
import { MEUS_ANUNCIOS, PUBLICAR } from '../rotas';
import { AnuncioEncerrado, EsquecerEncerramentoAoSair } from './anuncio-encerrado';
import { ListaDosProprios } from './lista-dos-proprios';

export function TelaMeusAnuncios({ pagina }: { pagina: PaginaComPedidos }) {
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Meus anúncios</h1>
        <AnuncioEncerrado />
        {/* A chave recomeça a lista quando o endereço muda de parte sem recarregar a página. */}
        <ListaDosProprios key={pagina.itens[0]?.id} parteInicial={pagina} agora={new Date()} />
      </div>
    </Moldura>
  );
}

/** Cursor que a API não entende: sem lista, só a saída para o começo dela. */
export function EnderecoDosPropriosInvalido() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo={TITULO_DO_ENDERECO_INVALIDO}
          texto="O link pode ter sido copiado pela metade ou alterado. Veja os seus anúncios desde o mais recente."
          acao={
            <Link href={MEUS_ANUNCIOS} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
              Ver meus anúncios
            </Link>
          }
        />
      </div>
    </Moldura>
  );
}

/** O título da página é a própria frase (CA-77): dois títulos seguidos diriam a mesma coisa. */
export function SemAnuncios() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Você ainda não publicou nenhum anúncio"
          texto="Perdeu ou encontrou um pet, ou tem um para doar? Depois de publicar, você acompanha, edita e encerra o anúncio por aqui."
          acao={
            <Link href={PUBLICAR} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
              Publicar anúncio
            </Link>
          }
        />
      </div>
    </Moldura>
  );
}

export function MeusAnunciosNaoCarregaram() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Não foi possível carregar os seus anúncios agora"
          texto="Pode ser a sua conexão ou uma falha nossa. Eles não mudaram. Espere alguns segundos e tente de novo."
          acao={<TentarDeNovo href={MEUS_ANUNCIOS} />}
        />
        <EsquecerEncerramentoAoSair />
      </div>
    </Moldura>
  );
}
