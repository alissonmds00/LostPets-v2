'use client';

import { useRouter } from 'next/navigation';
import { useTransition, type MouseEvent } from 'react';
import { botao } from './botao';
import { cliqueEhDoNavegador } from './clique';

/** Busca os dados da tela outra vez, no mesmo endereço: o filtro e a parte da lista se mantêm. */
export function TentarDeNovo({ href }: { href: string }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();

  function tentar(evento: MouseEvent) {
    if (cliqueEhDoNavegador(evento)) return;
    evento.preventDefault();
    if (!pendente) iniciar(() => router.refresh());
  }

  return (
    // Sem JavaScript, é um link comum, que recarrega a página.
    <a
      href={href}
      onClick={tentar}
      aria-disabled={pendente || undefined}
      className={`${botao.principal} relative w-full overflow-hidden sm:w-auto sm:min-w-52`}
    >
      {pendente ? 'Carregando…' : 'Tentar de novo'}
      {pendente && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
    </a>
  );
}
