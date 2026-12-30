'use client';

import type { Tipo } from '@lost-pets/contracts';
import { useCallback, useState } from 'react';
import { FUNDO_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { ROTULO_DO_TIPO } from '@/anuncios/rotulos';

/**
 * O cartaz da lista em miniatura: a palavra do tipo colada na foto. A foto é decorativa: tipo, título e cidade estão
 * em texto ao lado.
 */
export function CartazPequeno({ tipo, foto }: { tipo: Tipo; foto: string | undefined }) {
  const [falhou, setFalhou] = useState(false);
  // A imagem pode falhar antes da hidratação, quando o onError ainda não existe.
  const conferir = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0) setFalhou(true);
  }, []);
  return (
    <div className="self-start">
      <p className={`letra-cartaz px-2 py-1 text-legenda uppercase md:px-3 md:text-corpo ${FUNDO_DO_TIPO[tipo]}`}>
        {ROTULO_DO_TIPO[tipo]}
      </p>
      {falhou || !foto ? (
        <p className="flex aspect-4/3 items-center justify-center bg-superficie px-2 text-center text-legenda text-tinta-suave">
          A foto não carregou
        </p>
      ) : (
        <img
          ref={conferir}
          src={foto}
          alt=""
          width={320}
          height={240}
          onError={() => setFalhou(true)}
          className="aspect-4/3 w-full bg-superficie object-cover"
        />
      )}
    </div>
  );
}
