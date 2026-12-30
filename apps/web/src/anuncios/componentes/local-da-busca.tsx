'use client';

import type { Raio } from '@lost-pets/contracts';
import { useEffect, useRef, useState } from 'react';
import { botao } from './botao';

interface Props {
  /** O raio em uso. Sem ele, a lista é a do Brasil todo. */
  raio?: Raio;
  /** O ponto de partida acabou de ser gravado. */
  onLigar: (raio: Raio) => void;
}

/** De onde a busca mede e até que distância. Fica entre o filtro por tipo e os anúncios. */
export function LocalDaBusca({ raio, onLigar }: Props) {
  const [buscando, setBuscando] = useState(false);
  const bloco = useRef<HTMLDivElement>(null);
  const resumo = useRef<HTMLParagraphElement>(null);
  const focarResumo = useRef(false);

  // O botão tocado sai da tela, e o foco iria junto.
  useEffect(() => {
    if (raio && focarResumo.current) resumo.current?.focus();
    focarResumo.current = false;
  }, [raio]);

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
      // Quem foi para a lista enquanto esperava não perde o lugar.
      const foco = document.activeElement;
      focarResumo.current = !foco || foco === document.body || bloco.current.contains(foco);
      onLigar(RAIO_PADRAO);
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div ref={bloco} className="margem-pagina pt-3 pb-4 lg:pt-6 lg:pb-8">
      <span role="status" className="sr-only">
        {buscando ? 'Obtendo a localização…' : ''}
      </span>
      {raio ? (
        <p
          ref={resumo}
          tabIndex={-1}
          className="flex min-h-11 items-center font-bold text-pretty focus:shadow-none focus:outline-none"
        >
          A até {raio} km de você
        </p>
      ) : (
        <>
          <button
            type="button"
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
