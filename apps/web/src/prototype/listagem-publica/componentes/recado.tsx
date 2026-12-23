import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  texto: string;
  acao?: ReactNode;
  /** `h2` quando a tela já tem título. */
  nivel?: 'h1' | 'h2';
}

/** Tela sem anúncios para mostrar: diz o que houve e qual é a saída. */
export function Recado({ titulo, texto, acao, nivel: Titulo = 'h1' }: Props) {
  return (
    <div className="max-w-texto py-10 md:py-16">
      <Titulo className="letra-cartaz text-titulo md:text-titulo-grande">{titulo}</Titulo>
      <p className="mt-4 text-corpo text-pretty text-tinta-suave">{texto}</p>
      {acao && <div className="mt-8">{acao}</div>}
    </div>
  );
}
