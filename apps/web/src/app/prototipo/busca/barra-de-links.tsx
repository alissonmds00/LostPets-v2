import type { MouseEvent, ReactNode } from 'react';
import { cliqueEhDoNavegador } from '@/anuncios/componentes/clique';

interface Props<T> {
  /** Nome da barra para o leitor de tela. */
  nome: string;
  opcoes: { valor: T; conteudo: ReactNode }[];
  atual: T | undefined;
  /** Endereço de cada opção: sem JavaScript, ela é um link comum. */
  href: (valor: T) => string;
  onEscolher: (valor: T) => void;
  className?: string;
}

/** A barra do filtro por tipo (`navegacao-da-lista`), que passa a servir também ao raio. */
export function BarraDeLinks<T>({ nome, opcoes, atual, href, onEscolher, className = '' }: Props<T>) {
  function escolher(evento: MouseEvent, valor: T) {
    if (cliqueEhDoNavegador(evento)) return;
    evento.preventDefault();
    onEscolher(valor);
  }

  return (
    <nav aria-label={nome}>
      <ul className={`gap-0.5 overflow-clip rounded-controle border-2 border-tinta bg-tinta ${className}`}>
        {opcoes.map(({ valor, conteudo }) => (
          <li key={String(valor)} className="flex-auto bg-fundo">
            <a
              href={href(valor)}
              onClick={(e) => escolher(e, valor)}
              aria-current={atual === valor ? 'true' : undefined}
              className="group flex min-h-11 items-center justify-center gap-1.5 px-1.5 text-legenda font-bold font-stretch-88% whitespace-nowrap transition-colors duration-150 ease-saida hover:bg-superficie aria-current:bg-tinta aria-current:text-fundo focus-visible:shadow-none focus-visible:-outline-offset-6 aria-current:focus-visible:outline-fundo lg:min-h-12 lg:px-5 lg:text-corpo lg:font-stretch-100%"
            >
              {conteudo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
