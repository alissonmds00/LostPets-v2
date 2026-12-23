import type { ItemDaLista } from '@lost-pets/contracts';
import { CartaoAnuncio } from './cartao-anuncio';

export function ListaDeAnuncios({ itens }: { itens: ItemDaLista[] }) {
  return (
    <ul className="mx-auto grid max-w-pagina gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3">
      {itens.map((anuncio, i) => (
        <li key={anuncio.id}>
          <CartaoAnuncio anuncio={anuncio} prioridade={i < 3} />
        </li>
      ))}
    </ul>
  );
}
