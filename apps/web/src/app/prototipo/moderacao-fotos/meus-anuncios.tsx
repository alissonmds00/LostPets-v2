import { MEUS_ANUNCIOS, PEDIDOS } from './dados';
import { ItemDoAnunciante } from './item-do-anunciante';

export function MeusAnuncios() {
  return (
    <div className="margem-pagina pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Meus anúncios</h1>
      <ul className="mt-6 border-t-2 border-tinta lg:mt-10">
        {MEUS_ANUNCIOS.map((anuncio) => (
          <li key={anuncio.id}>
            <ItemDoAnunciante anuncio={anuncio} pedidos={PEDIDOS[anuncio.id]} />
          </li>
        ))}
      </ul>
    </div>
  );
}
