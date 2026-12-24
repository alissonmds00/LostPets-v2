'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { TERMOS, urlComOrigem } from '../rotas';

/** Leva aos termos, com a página atual como origem. Nos próprios termos, mantém a origem que já veio. */
export function LinkDosTermos({ className, children }: { className: string; children: ReactNode }) {
  const caminho = usePathname();
  const consulta = useSearchParams();
  const pagina = consulta.size > 0 ? `${caminho}?${consulta}` : caminho;
  const origem = caminho === TERMOS ? (consulta.get('origem') ?? '/') : pagina;
  return (
    <Link href={urlComOrigem(TERMOS, origem)} className={className}>
      {children}
    </Link>
  );
}
