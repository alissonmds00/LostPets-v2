'use client';

import type { Tipo } from '@lost-pets/contracts';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type MouseEvent, type ReactNode } from 'react';
import { urlDaLista } from '../rotas';
import { ROTULO_DO_TIPO } from '../rotulos';
import { cliqueEhDoNavegador } from './clique';
import { FUNDO_DO_TIPO } from './estilo-do-tipo';

type Opcao = Tipo | undefined;

/** Os tipos vêm dos rótulos para o esquema Zod não ir para o navegador. */
const OPCOES: Opcao[] = [undefined, ...(Object.keys(ROTULO_DO_TIPO) as Tipo[])];

interface Props {
  tipo: Opcao;
  children: ReactNode;
}

/** Filtro e resultado. Ao trocar de tipo, os anúncios visíveis ficam na tela até os novos chegarem. */
export function NavegacaoDaLista({ tipo, children }: Props) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const [escolhido, setEscolhido] = useState<Opcao>(tipo);
  // A opção tocada é indicada na hora, antes de os anúncios dela chegarem.
  const atual = pendente ? escolhido : tipo;

  function trocar(evento: MouseEvent<HTMLAnchorElement>, opcao: Opcao) {
    if (cliqueEhDoNavegador(evento)) return;
    evento.preventDefault();
    if (pendente || opcao === tipo) return;
    setEscolhido(opcao);
    iniciar(() => router.push(urlDaLista({ tipo: opcao }), { scroll: false }));
  }

  return (
    <>
      <div className="margem-pagina gap-x-12 pt-3 pb-5 lg:flex lg:items-end lg:justify-between lg:pt-8 lg:pb-10">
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
                  aria-current={atual === opcao ? 'true' : undefined}
                  className="flex min-h-11 items-center justify-center gap-1.5 px-1.5 text-legenda font-bold font-stretch-88% transition-colors duration-150 ease-saida hover:bg-superficie aria-current:bg-tinta aria-current:text-fundo focus-visible:shadow-none focus-visible:-outline-offset-6 aria-current:focus-visible:outline-fundo lg:min-h-12 lg:px-5 lg:text-corpo lg:font-stretch-100%"
                >
                  {opcao && (
                    <span aria-hidden className={`size-3 shrink-0 outline-fundo ${FUNDO_DO_TIPO[opcao]} ${atual === opcao ? 'outline-1' : ''}`} />
                  )}
                  {opcao ? ROTULO_DO_TIPO[opcao] : 'Todos'}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div aria-hidden className={`h-1 ${pendente ? 'trilho-andamento bg-linha' : ''}`} />
      <p role="status" className="sr-only">
        {pendente ? 'Carregando anúncios' : ''}
      </p>
      <div aria-busy={pendente} className={`transition-opacity duration-150 ease-saida ${pendente ? 'opacity-45' : ''}`}>
        {children}
      </div>
    </>
  );
}
