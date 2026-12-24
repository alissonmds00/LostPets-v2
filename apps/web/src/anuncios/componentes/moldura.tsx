import Link from 'next/link';
import type { ReactNode } from 'react';
import { AcessoAConta } from '@/identidade/componentes/acesso-a-conta';
import { demonstracaoLigada } from '../demonstracao';
import { RAIZ } from '../rotas';

export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="absolute top-2 left-2 z-10 -translate-y-20 rounded-controle bg-tinta px-4 py-3 font-bold text-fundo focus:translate-y-0"
      >
        Ir para o conteúdo
      </a>
      {demonstracaoLigada() && (
        <p className="bg-superficie text-legenda font-semibold">
          <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
        </p>
      )}
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-6">
        <Link
          href={RAIZ}
          className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao hover:underline hover:decoration-3 hover:underline-offset-4"
        >
          Lost Pets
        </Link>
        <AcessoAConta />
      </header>
      <main id="conteudo" tabIndex={-1} className="flex-1 pb-20 focus:outline-none">
        {children}
      </main>
    </div>
  );
}
