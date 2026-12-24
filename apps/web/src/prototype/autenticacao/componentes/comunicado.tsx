'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Icone, type TipoDeIcone } from './icone';

interface Props {
  tipo: TipoDeIcone;
  titulo: string;
  children?: ReactNode;
  id?: string;
  /** Leva o foco ao texto quando ele substitui o controle que a pessoa acabou de usar. */
  focar?: boolean;
}

/**
 * Resultado de uma ação, no lugar em que ela aconteceu. Não tem botão: a saída é a
 * ação logo abaixo, para a tela nunca ter dois botões que fazem o mesmo.
 */
export function Comunicado({ tipo, titulo, children, id, focar }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focar) caixa.current?.focus();
  }, [focar]);

  return (
    <div
      ref={caixa}
      id={id}
      role={tipo === 'erro' ? 'alert' : 'status'}
      tabIndex={-1}
      className={`flex gap-3 rounded-controle border-2 p-4 focus:shadow-none focus:outline-none ${
        tipo === 'erro' ? 'border-tinta bg-fundo' : 'border-superficie bg-superficie'
      }`}
    >
      <Icone tipo={tipo} />
      <div className="min-w-0">
        <p className="font-bold">{titulo}</p>
        {children && <div className="mt-1 space-y-2 text-pretty">{children}</div>}
      </div>
    </div>
  );
}
