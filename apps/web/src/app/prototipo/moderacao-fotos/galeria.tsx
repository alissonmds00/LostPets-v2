'use client';

import type { Especie } from '@lost-pets/contracts';
import { useEffect, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { FotoAnuncio } from '@/anuncios/componentes/foto-anuncio';
import { Seta } from '@/anuncios/componentes/seta';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import type { FotoPublica } from './dados';
import { FotoCobrivel } from './foto-coberta';

interface Props {
  fotos: FotoPublica[];
  descricao: string;
  especie: Especie;
  /** Abre tudo e diz quais fotos os outros veem cobertas. */
  doAnunciante?: boolean;
  /** Só no protótipo: por qual foto começa e se ela já foi revelada. */
  inicio?: number;
  reveladaNoInicio?: boolean;
}

const BOTAO = `${botao.secundario} max-[23.4375rem]:px-2`;

/** A `galeria` real, com a foto coberta. A escolha de revelar vale só enquanto a página está aberta (CA-97). */
export function Galeria({ fotos, descricao, especie, doAnunciante, inicio = 0, reveladaNoInicio }: Props) {
  const trilho = useRef<HTMLUListElement>(null);
  const [atual, setAtual] = useState(inicio);
  const [reveladas, setReveladas] = useState<number[]>(reveladaNoInicio ? [inicio] : []);
  const total = fotos.length;

  useEffect(() => {
    const el = trilho.current;
    if (el) el.scrollTo({ left: inicio * el.clientWidth, behavior: 'instant' });
  }, [inicio]);

  function irPara(indice: number) {
    const el = trilho.current;
    if (!el || indice < 0 || indice >= total) return;
    el.scrollTo({ left: indice * el.clientWidth });
  }

  function foto({ url, coberta }: FotoPublica, i: number) {
    const comum = { url, especie, descricao: total > 1 ? `Foto ${i + 1} de ${total}. ${descricao}` : descricao };
    if (!coberta || doAnunciante) return <FotoAnuncio {...comum} prioridade={i === 0} />;
    return (
      <FotoCobrivel
        {...comum}
        revelada={reveladas.includes(i)}
        onRevelar={() => setReveladas([...reveladas, i])}
        numero={total > 1 ? i + 1 : undefined}
      />
    );
  }

  return (
    <section aria-label="Fotos do anúncio">
      {total === 1 ? (
        foto(fotos[0]!, 0)
      ) : (
        <ul
          ref={trilho}
          onScroll={({ currentTarget: el }) => setAtual(Math.round(el.scrollLeft / el.clientWidth))}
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
      )}
      {total > 1 && (
        <div className="flex items-center justify-between gap-2 px-4 pt-3 md:px-0">
          <button type="button" onClick={() => irPara(atual - 1)} aria-disabled={atual === 0 || undefined} className={BOTAO}>
            <Seta paraTras /> Anterior
          </button>
          <p aria-live="polite" className="font-bold whitespace-nowrap tabular-nums">
            {atual + 1} de {total}
          </p>
          <button type="button" onClick={() => irPara(atual + 1)} aria-disabled={atual === total - 1 || undefined} className={BOTAO}>
            Próxima <Seta />
          </button>
        </div>
      )}
      {fotos[atual]?.coberta && doAnunciante && (
        <p className="px-4 pt-3 text-pretty md:px-0">
          <strong className="font-bold">Os outros veem esta foto coberta.</strong> Ela pode mostrar um ferimento ou outra cena
          forte. Quem quiser toca para ver.
        </p>
      )}
      {!doAnunciante && reveladas.includes(atual) && (
        <div className="px-4 pt-1 md:px-0">
          <button
            type="button"
            onClick={() => setReveladas(reveladas.filter((i) => i !== atual))}
            className={LINK_DE_TEXTO}
          >
            Cobrir a foto de novo
          </button>
        </div>
      )}
    </section>
  );
}
