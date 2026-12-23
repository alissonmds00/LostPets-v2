'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { esperar, listar, type ParteDaLista } from '../consulta';
import { urlDaLista, type Estado } from '../rotas';
import type { Tipo } from '../tipos';
import { botao } from './botao';
import { CartaoAnuncio } from './cartao-anuncio';

interface Props {
  parteInicial: ParteDaLista;
  tipo?: Tipo;
  hoje: string;
  estado?: Estado;
}

export function ListaDeAnuncios({ parteInicial, tipo, hoje, estado }: Props) {
  const [itens, setItens] = useState(parteInicial.itens);
  const [cursor, setCursor] = useState(parteInicial.proximoCursor);
  const [carregando, setCarregando] = useState(estado === 'carregando-mais');
  const [falhou, setFalhou] = useState(estado === 'ver-mais-falhou');
  const [aviso, setAviso] = useState('');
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

  async function verMais(evento: MouseEvent) {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
    evento.preventDefault();
    if (carregando) return;
    setCarregando(true);
    setFalhou(false);
    await esperar(900);
    const parte = listar(tipo, cursor);
    setCarregando(false);
    if (!parte) {
      setFalhou(true);
      return;
    }
    primeiroNovo.current = parte.itens[0]?.id;
    setItens((antes) => [...antes, ...parte.itens]);
    setCursor(parte.proximoCursor);
    setAviso(`Mais ${parte.itens.length} anúncios na lista`);
  }

  return (
    <>
      <ul
        ref={lista}
        className="mx-auto grid max-w-pagina gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3"
      >
        {itens.map((anuncio, i) => (
          <li key={anuncio.id}>
            <CartaoAnuncio
              anuncio={anuncio}
              hoje={hoje}
              prioridade={i < 3}
              abrindo={estado === 'abrindo' && i === 0}
            />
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
              <strong className="block font-bold">Não foi possível carregar mais anúncios agora.</strong>
              Os que já estão na tela continuam aqui.
            </p>
          )}
          <a
            href={urlDaLista({ tipo, cursor })}
            onClick={verMais}
            aria-disabled={carregando ? true : undefined}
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
