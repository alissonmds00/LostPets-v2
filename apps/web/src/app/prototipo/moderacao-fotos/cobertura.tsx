import type { ReactNode } from 'react';

export const MOTIVO_DA_COBERTURA = 'Pode mostrar um ferimento ou outra cena forte.';

/** No lugar da foto, um papel colado por cima dela. A foto nem é pedida ao servidor antes de ser revelada. */
export function Cobertura({ titulo = 'Foto coberta', texto, children }: { titulo?: string; texto: string; children?: ReactNode }) {
  return (
    <div className="relative flex aspect-4/3 w-full flex-col items-start justify-end border-2 border-tinta bg-superficie p-4 sm:p-5">
      <p className="letra-cartaz text-titulo">{titulo}</p>
      <p className="mt-1 max-w-[34ch] text-pretty">{texto}</p>
      {children}
    </div>
  );
}
