'use client';

import { useRef, useState } from 'react';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { apagarPontoDePartida } from '../cookie-do-ponto';
import { urlDaLista } from '../rotas';
import { RAIOS, rotuloDoPonto } from '../rotulos';
import { BarraDeLinks } from './barra-de-links';
import { botao } from './botao';
import { useBusca } from './busca';

/** De onde a busca mede e até que distância. Fica entre o filtro por tipo e os anúncios. */
export function LocalDaBusca() {
  const { atual, buscar } = useBusca();
  const { tipo, raio, ponto } = atual;
  const [buscando, setBuscando] = useState(false);
  const bloco = useRef<HTMLDivElement>(null);

  async function localizar() {
    if (buscando) return;
    setBuscando(true);
    try {
      // Só no toque: trazem o esquema Zod, que a lista não leva para o navegador.
      const [{ localizar: pedirAoAparelho }, { gravarPontoDePartida }, { RAIO_PADRAO }] = await Promise.all([
        import('@/publicacao/servicos/localizacao'),
        import('../ponto-de-partida'),
        import('@lost-pets/contracts'),
      ]);
      const resposta = await pedirAoAparelho();
      // Quem já saiu da página não é trazido de volta.
      if (resposta.em !== 'obtida' || !bloco.current) return;
      gravarPontoDePartida(resposta);
      const { latitude, longitude } = resposta;
      // Quem foi para a lista enquanto esperava não perde o lugar.
      const foco = document.activeElement;
      const perdeOFoco = !foco || foco === document.body || bloco.current.contains(foco);
      buscar({ ponto: { latitude, longitude }, raio: RAIO_PADRAO }, perdeOFoco ? 'resumo' : undefined);
    } finally {
      setBuscando(false);
    }
  }

  function limpar() {
    apagarPontoDePartida();
    buscar({ raio: undefined, ponto: undefined }, 'perto');
  }

  return (
    <div ref={bloco} className="margem-pagina pt-3 pb-4 lg:pt-6 lg:pb-8">
      <span role="status" className="sr-only">
        {buscando ? 'Obtendo a localização…' : ''}
      </span>
      {ponto ? (
        <div className="lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="flex min-h-11 items-center justify-between gap-x-4 lg:justify-start lg:gap-x-6">
            <p
              id="local-da-busca"
              data-foco="resumo"
              tabIndex={-1}
              className="min-w-0 font-bold text-pretty focus:shadow-none focus:outline-none"
            >
              {raio ? `A até ${raio} km de ` : 'Brasil todo, com a distância até '}
              {rotuloDoPonto(ponto)}
            </p>
            <button type="button" onClick={limpar} aria-describedby="local-da-busca" className={`${LINK_DE_TEXTO} shrink-0`}>
              Limpar
            </button>
          </div>
          <div className="mt-1 lg:mt-0">
            <BarraDeLinks
              nome="Filtrar por raio"
              className="flex"
              opcoes={RAIOS.map((valor) => ({ valor, conteudo: `${valor} km` }))}
              atual={raio}
              href={(valor) => urlDaLista({ tipo, raio: valor })}
              onEscolher={(valor) => buscar({ raio: valor })}
            />
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            data-foco="perto"
            onClick={localizar}
            aria-disabled={buscando || undefined}
            className={`${botao.secundario} relative w-full overflow-hidden sm:w-auto sm:min-w-64`}
          >
            {!buscando && <Mira />}
            {buscando ? 'Obtendo o local…' : 'Perto de mim'}
            {buscando && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
          </button>
          <p className="mt-2 text-legenda text-tinta-suave">Usamos só o local aproximado, sem guardá-lo no site.</p>
        </>
      )}
    </div>
  );
}

function Mira() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-current stroke-[2.5] max-[22.5rem]:hidden">
      <circle cx="10" cy="10" r="5.5" />
      <path d="M10 .5v4M10 15.5v4M.5 10h4M15.5 10h4" />
    </svg>
  );
}
