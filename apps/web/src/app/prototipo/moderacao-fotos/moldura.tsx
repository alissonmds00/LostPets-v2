import Link from 'next/link';
import type { ReactNode } from 'react';
import { AcaoDePublicar } from '@/publicacao/componentes/acao-de-publicar';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { RAIZ_DO_PROTOTIPO, irPara } from './rotas';

export type Conta = 'visitante' | 'anunciante' | 'administrador';

interface Props {
  conta: Conta;
  /** Quantos anúncios esperam o administrador. Ausente quando a contagem falhou (CA-101). */
  pendencias?: number;
  naFila: boolean;
  semPublicar?: boolean;
  anterior?: string;
  proximo?: string;
  children: ReactNode;
}

/** O nome da página, com a quantidade, como em "3 pedidos de contato": sem selo nem cor. */
function rotuloDaFila(pendencias: number | undefined): string {
  if (pendencias === undefined) return 'Anúncios para decidir';
  if (pendencias === 0) return 'Nenhum anúncio para decidir';
  return pendencias === 1 ? '1 anúncio para decidir' : `${pendencias} anúncios para decidir`;
}

/** A `moldura` real pergunta pela conta à API; esta decide pelo estado. */
export function Moldura({ conta, pendencias, naFila, semPublicar, anterior, proximo, children }: Props) {
  return (
    <div className="flex min-h-dvh flex-col">
      <p className="bg-superficie text-legenda font-semibold">
        <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
      </p>
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-3 sm:gap-6">
        <span className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao">Lost Pets</span>
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          {!semPublicar && <AcaoDePublicar href={irPara('fora')} />}
          {conta === 'visitante' ? (
            <Link
              href={irPara('fora')}
              className="inline-flex min-h-11 shrink-0 items-center rounded-controle border-2 border-tinta px-3 text-legenda font-bold hover:bg-superficie sm:px-4 sm:text-corpo"
            >
              Entrar
            </Link>
          ) : (
            <span className="flex min-h-11 min-w-11 items-center justify-end gap-2 font-bold">
              <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
                <circle cx="10" cy="5.5" r="4.5" />
                <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
              </svg>
              <span className="min-w-0 truncate underline underline-offset-4">{conta === 'anunciante' ? 'Marina' : 'Renata'}</span>
            </span>
          )}
        </div>
      </header>
      {/* Uma linha própria: em 390 px, o cabeçalho já está cheio. */}
      {conta === 'administrador' && (
        <nav aria-label="Administração" className="border-y border-linha">
          <div className="margem-pagina">
            <Link
              href={irPara(pendencias === 0 ? 'fila-vazia' : pendencias === 1 ? 'fila-retido' : 'fila')}
              aria-current={naFila ? 'page' : undefined}
              className={`${LINK_DE_TEXTO} aria-[current=page]:no-underline`}
            >
              {rotuloDaFila(pendencias)}
            </Link>
          </div>
        </nav>
      )}
      <main id="conteudo" tabIndex={-1} className={`flex-1 pb-20 focus:outline-none ${conta === 'administrador' ? 'pt-2' : ''}`}>
        {children}
      </main>
      <footer className="border-t border-linha text-legenda">
        <nav aria-label="Estados do protótipo" className="margem-pagina flex flex-wrap items-center gap-x-6 py-4">
          <Link href={RAIZ_DO_PROTOTIPO} className={LINK_DE_TEXTO}>
            Ver todos os estados
          </Link>
          {anterior && (
            <Link href={irPara(anterior)} className={LINK_DE_TEXTO}>
              Estado anterior
            </Link>
          )}
          {proximo && (
            <Link href={irPara(proximo)} className={LINK_DE_TEXTO}>
              Próximo estado
            </Link>
          )}
        </nav>
      </footer>
    </div>
  );
}
