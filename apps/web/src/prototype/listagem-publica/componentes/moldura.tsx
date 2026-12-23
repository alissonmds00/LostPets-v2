import Link from 'next/link';
import type { ReactNode } from 'react';
import { RAIZ } from '../rotas';

interface Props {
  children: ReactNode;
  /** Na implementação, vem da variável de demonstração (CA-12). */
  demonstracao?: boolean;
}

export function Moldura({ children, demonstracao = true }: Props) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="absolute top-2 left-2 z-10 -translate-y-20 rounded-controle bg-tinta px-4 py-3 font-bold text-fundo focus:translate-y-0"
      >
        Ir para o conteúdo
      </a>
      {demonstracao && (
        <p className="bg-superficie text-legenda font-semibold">
          <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
        </p>
      )}
      <header className="margem-pagina">
        <Link
          href={RAIZ}
          className="letra-cartaz inline-flex min-h-14 items-center text-titulo-cartao hover:underline hover:decoration-3 hover:underline-offset-4"
        >
          Lost Pets
        </Link>
      </header>
      <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <footer className="mt-20 border-t border-linha">
        <div className="margem-pagina flex flex-col gap-x-8 gap-y-1 py-6 text-legenda text-tinta-suave md:flex-row md:items-center md:justify-between">
          <p>Protótipo: ilustrações ocupam o lugar das fotos reais.</p>
          <Link
            href={`${RAIZ}/estados`}
            className="inline-flex min-h-11 items-center font-semibold text-tinta underline underline-offset-4 hover:decoration-2"
          >
            Ver os estados das telas
          </Link>
        </div>
      </footer>
    </div>
  );
}
