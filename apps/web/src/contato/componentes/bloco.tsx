import type { ReactNode } from 'react';

export function Bloco({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="contato" className="mt-8 bg-superficie p-5">
      <h2 id="contato" className="text-titulo-cartao font-bold">
        Contato do anunciante
      </h2>
      {children}
    </section>
  );
}
