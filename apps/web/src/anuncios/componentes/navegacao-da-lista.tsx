'use client';

import type { Raio, Tipo } from '@lost-pets/contracts';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type MouseEvent, type ReactNode } from 'react';
import { urlDaLista } from '../rotas';
import { ROTULO_DO_TIPO } from '../rotulos';
import { cliqueEhDoNavegador } from './clique';
import { FUNDO_DO_TIPO } from './estilo-do-tipo';
import { LocalDaBusca } from './local-da-busca';

type Opcao = Tipo | undefined;

/** Os tipos vêm dos rótulos para o esquema Zod não ir para o navegador. */
const OPCOES: Opcao[] = [undefined, ...(Object.keys(ROTULO_DO_TIPO) as Tipo[])];

interface Props {
  tipo: Opcao;
  raio?: Raio;
  /** Dito a leitores de tela quando os anúncios chegam (RNF-25). */
  resultado?: string;
  children: ReactNode;
}

/** Filtros e resultado. Ao trocar de filtro, os anúncios visíveis ficam na tela até os novos chegarem. */
export function NavegacaoDaLista({ tipo, raio, resultado, children }: Props) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const [escolhido, setEscolhido] = useState<{ tipo: Opcao; raio?: Raio }>({ tipo });
  // A opção tocada é indicada na hora, antes de os anúncios dela chegarem.
  const atual = pendente ? escolhido : { tipo, raio };
  // O aparelho pode responder depois de uma troca de tipo.
  const tipoAtual = useRef(tipo);
  useEffect(() => {
    tipoAtual.current = atual.tipo;
  });

  function trocar(evento: MouseEvent<HTMLAnchorElement>, opcao: Opcao) {
    if (cliqueEhDoNavegador(evento)) return;
    evento.preventDefault();
    if (pendente || opcao === tipo) return;
    setEscolhido({ tipo: opcao });
    iniciar(() => router.push(urlDaLista({ tipo: opcao }), { scroll: false }));
  }

  function ligarRaio(novo: Raio) {
    const escolha = { tipo: tipoAtual.current, raio: novo };
    const url = urlDaLista(escolha);
    setEscolhido(escolha);
    iniciar(() => {
      // No mesmo endereço, só o cookie mudou.
      if (url === location.pathname + location.search) router.refresh();
      else router.push(url, { scroll: false });
    });
  }

  return (
    <>
      <div className="margem-pagina gap-x-12 pt-3 lg:flex lg:items-end lg:justify-between lg:pt-8">
        <h1 className="letra-cartaz max-w-[28ch] text-titulo lg:text-titulo-grande">
          Pets perdidos, encontrados e para doação
        </h1>
        <nav aria-label="Filtrar por tipo" className="mt-4 lg:mt-0">
          <ul className="grid grid-cols-2 gap-0.5 overflow-clip rounded-controle border-2 border-tinta bg-tinta min-[22.5rem]:flex lg:inline-flex">
            {OPCOES.map((opcao) => (
              <li key={opcao ?? 'todos'} className="flex-auto bg-fundo">
                <a
                  href={urlDaLista({ tipo: opcao })}
                  onClick={(e) => trocar(e, opcao)}
                  aria-current={atual.tipo === opcao ? 'true' : undefined}
                  className="flex min-h-11 items-center justify-center gap-1.5 px-1.5 text-legenda font-bold font-stretch-88% transition-colors duration-150 ease-saida hover:bg-superficie aria-current:bg-tinta aria-current:text-fundo focus-visible:shadow-none focus-visible:-outline-offset-6 aria-current:focus-visible:outline-fundo lg:min-h-12 lg:px-5 lg:text-corpo lg:font-stretch-100%"
                >
                  {opcao && (
                    <span aria-hidden className={`size-3 shrink-0 outline-fundo ${FUNDO_DO_TIPO[opcao]} ${atual.tipo === opcao ? 'outline-1' : ''}`} />
                  )}
                  {opcao ? ROTULO_DO_TIPO[opcao] : 'Todos'}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <LocalDaBusca raio={atual.raio} onLigar={ligarRaio} />
      <div aria-hidden className={`h-1 ${pendente ? 'trilho-andamento bg-linha' : ''}`} />
      <p role="status" className="sr-only">
        {pendente ? 'Carregando anúncios' : resultado}
      </p>
      <div aria-busy={pendente} className={`transition-opacity duration-150 ease-saida ${pendente ? 'opacity-45' : ''}`}>
        {children}
      </div>
    </>
  );
}
