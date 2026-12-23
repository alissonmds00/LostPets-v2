'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { botao } from './botao';

/** No protótipo, tentar de novo abre a mesma tela sem o estado forçado. */
export function TentarDeNovo({ href }: { href: string }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  return (
    <button
      type="button"
      aria-disabled={pendente ? true : undefined}
      onClick={() => !pendente && iniciar(() => router.push(href))}
      className={`${botao.principal} relative w-full overflow-hidden sm:w-auto sm:min-w-52`}
    >
      {pendente ? 'Carregando…' : 'Tentar de novo'}
      {pendente && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
    </button>
  );
}
