import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { ListaDeAnuncios } from './lista-de-anuncios';
import { Moldura } from './moldura';
import { Recado } from './recado';

interface Props {
  pagina: PaginaDeAnuncios;
  /** O da URL, quando a tela não começa pela primeira parte. */
  cursor?: string;
}

export function TelaLista({ pagina, cursor }: Props) {
  return (
    <Moldura>
      <div className="margem-pagina pt-3 pb-5 lg:pt-8 lg:pb-10">
        <h1 className="letra-cartaz max-w-[28ch] text-titulo lg:text-titulo-grande">
          Pets perdidos, encontrados e para doação
        </h1>
      </div>
      {pagina.itens.length === 0 ? (
        <div className="margem-pagina">
          <Recado
            nivel="h2"
            titulo="Ainda não há anúncios"
            texto="Quando alguém anunciar um pet, ele aparece aqui, do mais recente ao mais antigo."
          />
        </div>
      ) : (
        // A chave recomeça a lista quando a navegação muda de parte sem recarregar a página.
        <ListaDeAnuncios key={cursor} parteInicial={pagina} agora={new Date()} />
      )}
    </Moldura>
  );
}
