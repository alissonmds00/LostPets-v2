'use client';

import type { Tipo } from '@lost-pets/contracts';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import { urlDaLista } from '../rotas';
import { ROTULO_DO_TIPO } from '../rotulos';
import { BarraDeLinks } from './barra-de-links';
import { ContextoDaBusca, type Busca, type Foco } from './busca';
import { FUNDO_DO_TIPO } from './estilo-do-tipo';
import { LocalDaBusca } from './local-da-busca';

/** Os tipos vêm dos rótulos para o esquema Zod não ir para o navegador. */
const TIPOS: (Tipo | undefined)[] = [undefined, ...(Object.keys(ROTULO_DO_TIPO) as Tipo[])];

interface Props extends Busca {
  /** Dito a leitores de tela quando os anúncios chegam (RNF-25). */
  resultado?: string;
  children: ReactNode;
}

/** Filtros e resultado. Ao trocar de filtro, os anúncios visíveis ficam na tela até os novos chegarem. */
export function NavegacaoDaLista({ tipo, raio, ponto, resultado, children }: Props) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const [escolhida, setEscolhida] = useState<Busca>({});
  // A opção tocada é indicada na hora, antes de os anúncios dela chegarem.
  const atual = pendente ? escolhida : { tipo, raio, ponto };
  // O aparelho pode responder depois de uma troca de filtro.
  const buscaAtual = useRef<Busca>(atual);
  const foco = useRef<Foco>(undefined);
  useEffect(() => {
    buscaAtual.current = atual;
    const alvo = foco.current && document.querySelector<HTMLElement>(`[data-foco="${foco.current}"]`);
    if (!alvo) return;
    foco.current = undefined;
    alvo.focus();
  });

  function buscar(mudanca: Busca, novoFoco?: Foco) {
    const nova = { ...buscaAtual.current, ...mudanca };
    const url = urlDaLista({ tipo: nova.tipo, raio: nova.raio });
    foco.current = novoFoco;
    setEscolhida(nova);
    iniciar(() => {
      // "Limpar" apagou o cookie: o que o navegador guardou para o voltar não vale mais (CA-73).
      if ('ponto' in mudanca && !mudanca.ponto) router.refresh();
      // No mesmo endereço, só o cookie mudou: `replace` busca de novo sem repetir a página no histórico.
      if (url === location.pathname + location.search) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    });
  }

  return (
    <ContextoDaBusca value={{ atual, buscar }}>
      <div className="margem-pagina gap-x-12 pt-3 lg:flex lg:items-end lg:justify-between lg:pt-8">
        <h1 className="letra-cartaz max-w-[28ch] text-titulo lg:text-titulo-grande">
          Pets perdidos, encontrados e para doação
        </h1>
        <div className="mt-4 lg:mt-0">
          <BarraDeLinks
            nome="Filtrar por tipo"
            className="grid grid-cols-2 min-[22.5rem]:flex"
            opcoes={TIPOS.map((valor) => ({
              valor,
              conteudo: (
                <>
                  {valor && (
                    <span aria-hidden className={`size-3 shrink-0 outline-fundo group-aria-current:outline-1 ${FUNDO_DO_TIPO[valor]}`} />
                  )}
                  {valor ? ROTULO_DO_TIPO[valor] : 'Todos'}
                </>
              ),
            }))}
            atual={atual.tipo}
            href={(valor) => urlDaLista({ tipo: valor, raio: atual.raio })}
            onEscolher={(valor) => buscar({ tipo: valor })}
          />
        </div>
      </div>
      <LocalDaBusca />
      <div aria-hidden className={`h-1 ${pendente ? 'trilho-andamento bg-linha' : ''}`} />
      <p role="status" className="sr-only">
        {pendente ? 'Carregando anúncios' : resultado}
      </p>
      <div aria-busy={pendente} className={`transition-opacity duration-150 ease-saida ${pendente ? 'opacity-45' : ''}`}>
        {children}
      </div>
    </ContextoDaBusca>
  );
}
