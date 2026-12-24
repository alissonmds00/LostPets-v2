import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  introducao?: ReactNode;
  children: ReactNode;
}

/** Título e contexto à esquerda, tarefa à direita. No celular, uma coluna só, na mesma ordem. */
export function PaginaEmDuasPartes({ titulo, introducao, children }: Props) {
  return (
    <div className="margem-pagina grid gap-x-16 gap-y-7 pt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:pt-14">
      <div className="max-w-texto">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">{titulo}</h1>
        {introducao && <div className="mt-3 max-w-formulario space-y-3 text-pretty lg:mt-5">{introducao}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
