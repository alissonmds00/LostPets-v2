'use client';

import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { buscarParteSeguinte } from '../acoes';
import { urlDaLista } from '../rotas';
import { botao } from './botao';
import type { Busca } from './busca';
import { CartaoAnuncio } from './cartao-anuncio';
import { cliqueEhDoNavegador } from './clique';
import { TITULO_DA_FALHA } from './falha-ao-carregar';

interface Props {
  parteInicial: PaginaDeAnuncios;
  /** A busca com que a lista foi aberta. Vale nas partes seguintes, mesmo que o cookie mude em outra aba. */
  busca: Busca;
  agora: Date;
}

export function ListaDeAnuncios({ parteInicial, busca, agora }: Props) {
  const [itens, setItens] = useState(parteInicial.itens);
  const [cursor, setCursor] = useState(parteInicial.proximoCursor);
  const [aviso, setAviso] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [falhou, setFalhou] = useState(false);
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
    if (cliqueEhDoNavegador(evento)) return;
    evento.preventDefault();
    // Dois pedidos com o mesmo cursor repetiriam os itens. O estado só muda na renderização seguinte.
    if (buscando.current) return;
    buscando.current = true;
    setCarregando(true);
    setFalhou(false);
    try {
      const parte = await buscarParteSeguinte(cursorAtual, busca);
      primeiroNovo.current = parte.itens[0]?.id;
      setItens((antes) => [...antes, ...parte.itens]);
      setCursor(parte.proximoCursor);
      setAviso(`Mais ${parte.itens.length} ${parte.itens.length === 1 ? 'anúncio' : 'anúncios'} na lista`);
    } catch {
      // Os anúncios já carregados e o cursor ficam: o mesmo link tenta de novo (CA-14).
      setFalhou(true);
    } finally {
      buscando.current = false;
      setCarregando(false);
    }
  }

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
      <p role="status" className="sr-only">
        {carregando ? 'Carregando mais anúncios' : aviso}
      </p>
      {cursor && (
        <div className="margem-pagina mt-12 flex flex-col items-center gap-5 md:mt-16">
          {falhou && (
            <p role="alert" className="max-w-texto text-center text-balance">
              <strong className="block font-bold">{TITULO_DA_FALHA}.</strong>
              Os que já estão na tela continuam aqui.
            </p>
          )}
          {/* Sem JavaScript, é um link comum para a parte seguinte. */}
          <a
            href={urlDaLista({ tipo: busca.tipo, raio: busca.raio, cursor })}
            onClick={(evento) => verMais(evento, cursor)}
            aria-disabled={carregando || undefined}
            className={`${botao.principal} relative w-full overflow-hidden md:w-72`}
          >
            {carregando ? 'Carregando…' : falhou ? 'Tentar de novo' : 'Ver mais'}
            {carregando && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
          </a>
        </div>
      )}
    </>
  );
}
