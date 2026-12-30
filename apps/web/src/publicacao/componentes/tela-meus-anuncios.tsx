import type { ItemDosProprios } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { MEUS_ANUNCIOS, PUBLICAR } from '../rotas';
import { AnuncioEncerrado } from './anuncio-encerrado';
import { ItemDoAnunciante } from './item-do-anunciante';

export function TelaMeusAnuncios({ anuncios }: { anuncios: ItemDosProprios[] }) {
  const agora = new Date();
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Meus anúncios</h1>
        <AnuncioEncerrado />
        <ul className="mt-6 border-t-2 border-tinta lg:mt-10">
          {anuncios.map((anuncio) => (
            <li key={anuncio.id}>
              <ItemDoAnunciante anuncio={anuncio} agora={agora} />
            </li>
          ))}
        </ul>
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
      </div>
    </Moldura>
  );
}
