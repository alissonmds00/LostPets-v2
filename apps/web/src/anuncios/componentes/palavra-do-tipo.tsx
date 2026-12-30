import type { Tipo } from '@lost-pets/contracts';
import type { ReactNode } from 'react';
import { ROTULO_DO_TIPO } from '../rotulos';
import { FUNDO_DO_TIPO, LETRA_DO_TIPO } from './estilo-do-tipo';

interface Props {
  tipo: Tipo;
  tempo?: string;
  lugar: string;
  /** Sob o lugar. */
  children?: ReactNode;
}

/** Cabeça do cartaz: a palavra do tipo de margem a margem, com tempo e lugar logo abaixo. */
export function PalavraDoTipo({ tipo, tempo, lugar, children }: Props) {
  return (
    <div className={`px-4 pt-3 pb-3.5 ${FUNDO_DO_TIPO[tipo]}`}>
      <div className="@container">
        <p
          className={`w-max text-[min(19.8cqi,6rem)] leading-none font-extrabold whitespace-nowrap uppercase ${LETRA_DO_TIPO[tipo]}`}
        >
          {ROTULO_DO_TIPO[tipo]}
        </p>
      </div>
      <p className="mt-2 flex justify-between gap-x-4 text-corpo font-bold">
        <span className="min-w-0">{lugar}</span>
        {tempo && <span className="shrink-0">{tempo}</span>}
      </p>
      {children}
    </div>
  );
}
