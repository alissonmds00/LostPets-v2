'use client';

import type { Especie } from '@lost-pets/contracts';
import { useRef, useState } from 'react';
import { botao } from './botao';
import { FotoAnuncio } from './foto-anuncio';
import { Seta } from './seta';

interface Props {
  /** URLs das fotos, na ordem do anúncio. */
  fotos: string[];
  descricao: string;
  especie: Especie;
}

/** Abaixo de 375 px, menos folga dos lados: em Conferir, com a moldura, o contador já não cabia em uma linha em 360. */
const BOTAO = `${botao.secundario} max-[23.4375rem]:px-2`;

/** Fotos no ritmo do visitante: sem troca automática e, com uma só, sem controles (CA-07). */
export function Galeria({ fotos, descricao, especie }: Props) {
  const trilho = useRef<HTMLUListElement>(null);
  const [atual, setAtual] = useState(0);
  const total = fotos.length;

  function irPara(indice: number) {
    const el = trilho.current;
    if (!el || indice < 0 || indice >= total) return;
    el.scrollTo({ left: indice * el.clientWidth });
  }

  function acompanhar() {
    const el = trilho.current;
    if (el) setAtual(Math.round(el.scrollLeft / el.clientWidth));
  }

  if (total <= 1) {
    return <FotoAnuncio url={fotos[0]!} descricao={descricao} especie={especie} prioridade />;
  }

  return (
    <section aria-label="Fotos do anúncio">
      <ul
        ref={trilho}
        onScroll={acompanhar}
        tabIndex={0}
        aria-label="Fotos, role para o lado"
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none]"
      >
        {fotos.map((url, i) => (
          <li key={url} className="w-full shrink-0 snap-center snap-always">
            <FotoAnuncio
              url={url}
              descricao={`Foto ${i + 1} de ${total}. ${descricao}`}
              especie={especie}
              prioridade={i === 0}
            />
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-2 px-4 pt-3 md:px-0">
        <button
          type="button"
          onClick={() => irPara(atual - 1)}
          aria-disabled={atual === 0 ? true : undefined}
          className={BOTAO}
        >
          <Seta paraTras /> Anterior
        </button>
        <p aria-live="polite" className="font-bold whitespace-nowrap tabular-nums">
          {atual + 1} de {total}
        </p>
        <button
          type="button"
          onClick={() => irPara(atual + 1)}
          aria-disabled={atual === total - 1 ? true : undefined}
          className={BOTAO}
        >
          Próxima <Seta />
        </button>
      </div>
    </section>
  );
}
