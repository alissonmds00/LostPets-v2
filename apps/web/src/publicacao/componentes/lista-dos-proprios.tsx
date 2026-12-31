'use client';

import { useVerMais, VerMais } from '@/anuncios/componentes/ver-mais';
import type { PaginaComPedidos } from '@/contato/api-da-contagem';
import { buscarParteDosProprios } from '../acoes-dos-proprios';
import { urlDeMeusAnuncios } from '../rotas';
import { ItemDoAnunciante } from './item-do-anunciante';

export function ListaDosProprios({ parteInicial, agora }: { parteInicial: PaginaComPedidos; agora: Date }) {
  const { itens, cursor, lista, ...estado } = useVerMais({
    parteInicial,
    pedir: buscarParteDosProprios,
    focar: (ul, _, posicao) => {
      const titulo = ul.children[posicao]?.querySelector('h2');
      const link = titulo?.querySelector('a');
      // Fora do Ativo, o título não é link: passa a aceitar o foco.
      if (titulo && !link) titulo.tabIndex = -1;
      (link ?? titulo)?.focus({ preventScroll: true });
    },
  });

  return (
    <>
      <ul ref={lista} className="mt-6 border-t-2 border-tinta lg:mt-10">
        {itens.map((anuncio) => (
          <li key={anuncio.id}>
            <ItemDoAnunciante anuncio={anuncio} agora={agora} />
          </li>
        ))}
      </ul>
      <VerMais
        {...estado}
        href={cursor && urlDeMeusAnuncios(cursor)}
        tituloDaFalha="Não foi possível carregar os seus anúncios agora"
        classe="mt-10"
        classeDoBotao="sm:w-auto sm:min-w-52"
      />
    </>
  );
}
