'use client';

import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { buscarParteSeguinte } from '../acoes';
import { urlDaLista } from '../rotas';
import { botao } from './botao';
import { CartaoAnuncio } from './cartao-anuncio';

interface Props {
  parteInicial: PaginaDeAnuncios;
  agora: Date;
}

export function ListaDeAnuncios({ parteInicial, agora }: Props) {
  const [itens, setItens] = useState(parteInicial.itens);
  const [cursor, setCursor] = useState(parteInicial.proximoCursor);
  const [aviso, setAviso] = useState('');
  const buscando = useRef(false);
  const primeiroNovo = useRef<string | undefined>(undefined);
  const lista = useRef<HTMLUListElement>(null);

  // Leva o foco ao primeiro anúncio novo: o botão pode ter saído da tela.
  useEffect(() => {
    if (!primeiroNovo.current) return;
    lista.current
      ?.querySelector<HTMLAnchorElement>(`[data-anuncio="${primeiroNovo.current}"]`)
      ?.focus({ preventScroll: true });
    primeiroNovo.current = undefined;
  }, [itens]);

  async function verMais(evento: MouseEvent, cursorAtual: string) {
    // Abrir em outra aba ou janela continua sendo do navegador.
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
    evento.preventDefault();
    // Dois pedidos com o mesmo cursor repetiriam os itens.
    if (buscando.current) return;
    buscando.current = true;
    try {
      const parte = await buscarParteSeguinte(cursorAtual);
      primeiroNovo.current = parte.itens[0]?.id;
      setItens((antes) => [...antes, ...parte.itens]);
      setCursor(parte.proximoCursor);
      setAviso(`Mais ${parte.itens.length} ${parte.itens.length === 1 ? 'anúncio' : 'anúncios'} na lista`);
    } finally {
      buscando.current = false;
    }
  }

  return (
    <>
      <ul
        ref={lista}
        className="mx-auto grid max-w-pagina gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3"
      >
        {itens.map((anuncio, i) => (
          <li key={anuncio.id}>
            <CartaoAnuncio anuncio={anuncio} agora={agora} prioridade={i < 3} />
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {aviso}
      </p>
      {cursor && (
        <div className="margem-pagina mt-12 flex flex-col items-center md:mt-16">
          {/* Sem JavaScript, é um link comum para a parte seguinte. */}
          <a
            href={urlDaLista({ cursor })}
            onClick={(evento) => verMais(evento, cursor)}
            className={`${botao.principal} w-full md:w-72`}
          >
            Ver mais
          </a>
        </div>
      )}
    </>
  );
}
