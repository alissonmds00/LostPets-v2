import type { ItemDosProprios } from '@lost-pets/contracts';
import { ItemDoAnunciante } from './item-do-anunciante';

/** `contagem` vem de uma segunda consulta. Se ela falhar, a lista aparece do mesmo jeito (CA-92). */
export function MeusAnuncios({ anuncios, contagem }: { anuncios: ItemDosProprios[]; contagem?: Record<string, number> }) {
  return (
    <div className="margem-pagina pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Meus anúncios</h1>
      <ul className="mt-6 border-t-2 border-tinta lg:mt-10">
        {anuncios.map((anuncio) => (
          <li key={anuncio.id}>
            <ItemDoAnunciante anuncio={anuncio} pedidos={contagem?.[anuncio.id]} />
          </li>
        ))}
      </ul>
    </div>
  );
}
