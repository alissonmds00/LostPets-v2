import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { ListaDeAnuncios } from './lista-de-anuncios';
import { Moldura } from './moldura';

export function TelaLista({ pagina }: { pagina: PaginaDeAnuncios }) {
  return (
    <Moldura>
      <div className="margem-pagina pt-3 pb-5 lg:pt-8 lg:pb-10">
        <h1 className="letra-cartaz max-w-[28ch] text-titulo lg:text-titulo-grande">
          Pets perdidos, encontrados e para doação
        </h1>
      </div>
      <ListaDeAnuncios itens={pagina.itens} />
    </Moldura>
  );
}
