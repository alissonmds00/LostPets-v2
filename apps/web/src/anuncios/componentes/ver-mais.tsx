'use client';

import { unstable_rethrow } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type MouseEvent } from 'react';
import { botao } from './botao';
import { cliqueEhDoNavegador } from './clique';

interface Parte<Item> {
  itens: Item[];
  proximoCursor?: string;
}

interface Opcoes<Item> {
  parteInicial: Parte<Item>;
  pedir: (cursor: string) => Promise<Parte<Item>>;
  /** Leva o foco ao primeiro item novo: o botão pode ter saído da tela. */
  focar: (lista: HTMLUListElement, novo: Item, posicao: number) => void;
  /** O que a lista traz, no singular, para o aviso ao leitor de tela. */
  palavra?: string;
}

/** A lista que cresce por partes: um pedido por vez, e o que já veio fica quando a parte seguinte falha (CA-14). */
export function useVerMais<Item>({ parteInicial, pedir, focar, palavra = 'anúncio' }: Opcoes<Item>) {
  const [itens, setItens] = useState(parteInicial.itens);
  const [cursor, setCursor] = useState(parteInicial.proximoCursor);
  const [aviso, setAviso] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [, iniciar] = useTransition();
  const buscando = useRef(false);
  const primeiroNovo = useRef<{ item: Item; posicao: number }>(undefined);
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (primeiroNovo.current && lista.current) {
      focar(lista.current, primeiroNovo.current.item, primeiroNovo.current.posicao);
    }
    primeiroNovo.current = undefined;
    // Só quando a lista cresce: `focar` é uma função nova a cada renderização.
  }, [itens]);

  function verMais(evento: MouseEvent) {
    if (cliqueEhDoNavegador(evento)) return;
    evento.preventDefault();
    // Dois pedidos com o mesmo cursor repetiriam os itens. O estado só muda na renderização seguinte.
    if (buscando.current || !cursor) return;
    buscando.current = true;
    setCarregando(true);
    setFalhou(false);
    // Na transição, o redirecionamento de uma ação chega a quem navega.
    iniciar(async () => {
      try {
        const parte = await pedir(cursor);
        if (parte.itens[0]) primeiroNovo.current = { item: parte.itens[0], posicao: itens.length };
        setItens((antes) => [...antes, ...parte.itens]);
        setCursor(parte.proximoCursor);
        setAviso(`Mais ${parte.itens.length} ${parte.itens.length === 1 ? palavra : `${palavra}s`} na lista`);
      } catch (erro) {
        unstable_rethrow(erro);
        // Os itens já carregados e o cursor ficam: o mesmo link tenta de novo.
        setFalhou(true);
      } finally {
        buscando.current = false;
        setCarregando(false);
      }
    });
  }

  return { itens, cursor, lista, verMais, carregando, falhou, aviso: carregando ? `Carregando mais ${palavra}s` : aviso };
}

interface Props {
  /** Sem JavaScript, o botão é um link comum para a parte seguinte. Sem ele, não há mais partes. */
  href?: string;
  verMais: (evento: MouseEvent) => void;
  carregando: boolean;
  falhou: boolean;
  aviso: string;
  tituloDaFalha: string;
  classe: string;
  classeDoBotao: string;
}

export function VerMais({ href, verMais, carregando, falhou, aviso, tituloDaFalha, classe, classeDoBotao }: Props) {
  return (
    <>
      <p role="status" className="sr-only">
        {aviso}
      </p>
      {href && (
        <div className={`flex flex-col items-center gap-5 ${classe}`}>
          {falhou && (
            <p role="alert" className="max-w-texto text-center text-balance">
              <strong className="block font-bold">{tituloDaFalha}.</strong>
              Os que já estão na tela continuam aqui.
            </p>
          )}
          <a
            href={href}
            onClick={verMais}
            aria-disabled={carregando || undefined}
            className={`${botao.principal} relative w-full overflow-hidden ${classeDoBotao}`}
          >
            {carregando ? 'Carregando…' : falhou ? 'Tentar de novo' : 'Ver mais'}
            {carregando && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
          </a>
        </div>
      )}
    </>
  );
}
