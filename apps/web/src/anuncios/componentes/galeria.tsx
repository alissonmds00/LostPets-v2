'use client';

import type { DetalheDoAnuncio, Especie } from '@lost-pets/contracts';
import { useRef, useState } from 'react';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { botao } from './botao';
import { FotoAnuncio } from './foto-anuncio';
import { FotoCobrivel } from './foto-coberta';
import { Seta } from './seta';

interface Props {
  /** Na ordem do anúncio. */
  fotos: DetalheDoAnuncio['fotos'];
  descricao: string;
  especie: Especie;
  /** Abre tudo e diz quais fotos os outros veem cobertas. */
  doAnunciante?: boolean;
}

/** Abaixo de 375 px, menos folga dos lados: em Conferir, com a moldura, o contador já não cabia em uma linha em 360. */
const BOTAO = `${botao.secundario} max-[23.4375rem]:px-2`;

/** Fotos no ritmo do visitante: sem troca automática e, com uma só, sem controles (CA-07). Revelar vale só nesta visita (CA-97). */
export function Galeria({ fotos, descricao, especie, doAnunciante = false }: Props) {
  const trilho = useRef<HTMLUListElement>(null);
  const [atual, setAtual] = useState(0);
  const [reveladas, setReveladas] = useState<string[]>([]);
  const total = fotos.length;
  const naTela = fotos[atual];

  function irPara(indice: number) {
    const el = trilho.current;
    if (!el || indice < 0 || indice >= total) return;
    el.scrollTo({ left: indice * el.clientWidth });
  }

  function acompanhar() {
    const el = trilho.current;
    if (el) setAtual(Math.round(el.scrollLeft / el.clientWidth));
  }

  function foto({ url, coberta }: Props['fotos'][number], i: number) {
    const comum = { url, especie, descricao: total > 1 ? `Foto ${i + 1} de ${total}. ${descricao}` : descricao };
    if (!coberta || doAnunciante) return <FotoAnuncio {...comum} prioridade={i === 0} />;
    return (
      <FotoCobrivel
        {...comum}
        revelada={reveladas.includes(url)}
        onRevelar={() => setReveladas([...reveladas, url])}
        numero={total > 1 ? i + 1 : undefined}
      />
    );
  }

  return (
    <section aria-label="Fotos do anúncio">
      {total <= 1 ? (
        foto(fotos[0]!, 0)
      ) : (
        <>
          <ul
            ref={trilho}
            onScroll={acompanhar}
            tabIndex={0}
            aria-label="Fotos, role para o lado"
            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none]"
          >
            {fotos.map((f, i) => (
              <li key={f.url} className="w-full shrink-0 snap-center snap-always">
                {foto(f, i)}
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
        </>
      )}
      {doAnunciante && (
        // A região existe antes do texto: o leitor de tela só anuncia o que muda dentro dela.
        <div aria-live="polite">
          {naTela?.coberta && (
            <p className="px-4 pt-3 text-pretty md:px-0">
              <strong className="font-bold">Os outros veem esta foto coberta.</strong> Ela pode mostrar um ferimento ou outra cena
              forte. Quem quiser toca para ver.
            </p>
          )}
        </div>
      )}
      {naTela && reveladas.includes(naTela.url) && (
        <div className="px-4 pt-1 md:px-0">
          <button
            type="button"
            onClick={() => setReveladas(reveladas.filter((url) => url !== naTela.url))}
            className={LINK_DE_TEXTO}
          >
            Cobrir a foto de novo
          </button>
        </div>
      )}
    </section>
  );
}
