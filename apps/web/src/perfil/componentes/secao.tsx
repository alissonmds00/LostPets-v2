import type { ReactNode } from 'react';

/** Título à esquerda e conteúdo à direita, como nos dados do anúncio. No celular, empilhados. */
export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-2 border-b border-linha py-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-8">
      <h2 className="text-titulo-cartao font-bold">{titulo}</h2>
      <div className="max-w-texto min-w-0">{children}</div>
    </section>
  );
}
