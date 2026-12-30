'use client';

import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { buscarParteSeguinte } from '../acoes';
import { urlDaLista } from '../rotas';
import type { Busca } from './busca';
import { CartaoAnuncio } from './cartao-anuncio';
import { TITULO_DA_FALHA } from './falha-ao-carregar';
import { useVerMais, VerMais } from './ver-mais';

interface Props {
  parteInicial: PaginaDeAnuncios;
  /** A busca com que a lista foi aberta. Vale nas partes seguintes, mesmo que o cookie mude em outra aba. */
  busca: Busca;
  agora: Date;
}

export function ListaDeAnuncios({ parteInicial, busca, agora }: Props) {
  const { itens, cursor, lista, ...estado } = useVerMais({
    parteInicial,
    pedir: (cursorAtual) => buscarParteSeguinte(cursorAtual, busca),
    focar: (ul, novo) =>
      ul.querySelector<HTMLAnchorElement>(`[data-anuncio="${novo.id}"]`)?.focus({ preventScroll: true }),
  });

  return (
    <>
      <ul
        ref={lista}
        className="mx-auto grid max-w-pagina grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3"
      >
        {itens.map((anuncio, i) => (
          <li key={anuncio.id}>
            <CartaoAnuncio anuncio={anuncio} agora={agora} prioridade={i < 3} />
          </li>
        ))}
      </ul>
      <VerMais
        {...estado}
        href={cursor && urlDaLista({ tipo: busca.tipo, raio: busca.raio, cursor })}
        tituloDaFalha={TITULO_DA_FALHA}
        classe="margem-pagina mt-12 md:mt-16"
        classeDoBotao="md:w-72"
      />
    </>
  );
}
