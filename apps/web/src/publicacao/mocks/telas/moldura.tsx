import Link from 'next/link';
import type { ReactNode } from 'react';
import { AcaoDePublicar } from '../../componentes/acao-de-publicar';
import type { Conta } from '../dados';
import { RAIZ, urlDaLista, urlDeEntrar, urlDePublicar, urlDosTermos } from '../rotas';

interface Props {
  conta?: Conta;
  /** No próprio formulário, o cabeçalho não convida a começar outro. */
  semPublicar?: boolean;
  children: ReactNode;
}

/** A `Moldura` das telas reais, com "Publicar anúncio" no cabeçalho. O rodapé é só do protótipo. */
export function Moldura({ conta, semPublicar, children }: Props) {
  const publicar = !conta ? urlDeEntrar() : conta.faltaAceite ? urlDosTermos() : urlDePublicar();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="absolute top-2 left-2 z-10 -translate-y-20 rounded-controle bg-tinta px-4 py-3 font-bold text-fundo focus:translate-y-0"
      >
        Ir para o conteúdo
      </a>
      <p className="bg-superficie text-legenda font-semibold">
        <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
      </p>
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-3 sm:gap-6">
        <Link
          href={urlDaLista(conta ? 'usuario' : 'visitante')}
          className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao hover:underline hover:decoration-3 hover:underline-offset-4"
        >
          Lost Pets
        </Link>
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          {!semPublicar && <AcaoDePublicar href={publicar} />}
          <AcessoAConta conta={conta} />
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="flex-1 pb-20 focus:outline-none">
        {children}
      </main>
      <footer className="border-t border-linha text-legenda">
        <div className="margem-pagina flex flex-wrap items-center justify-between gap-x-6 py-4">
          <p className="text-tinta-suave">Protótipo: pessoas e anúncios inventados.</p>
          <Link href={RAIZ} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            Ver todos os estados
          </Link>
        </div>
      </footer>
    </div>
  );
}

/** O acesso à conta das telas reais, com o nome cedendo espaço ao botão de publicar. */
function AcessoAConta({ conta }: { conta?: Conta }) {
  if (!conta) {
    return (
      <Link
        href={urlDeEntrar()}
        className="inline-flex min-h-11 shrink-0 items-center rounded-controle border-2 border-tinta px-3 text-legenda font-bold transition-colors duration-150 ease-saida hover:bg-superficie active:bg-linha sm:px-4 sm:text-corpo"
      >
        Entrar
      </Link>
    );
  }
  return (
    <Link
      href={conta.faltaAceite ? urlDosTermos() : RAIZ}
      className="group inline-flex min-h-11 min-w-11 flex-col items-end justify-center leading-tight"
    >
      <span className="flex max-w-full items-center gap-2 font-bold">
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
          <circle cx="10" cy="5.5" r="4.5" />
          <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
        </svg>
        <span className="min-w-0 truncate underline underline-offset-4 group-hover:decoration-2 sm:max-w-60">
          {conta.nome.split(' ')[0]}
        </span>
      </span>
      {conta.faltaAceite ? (
        <span className="text-legenda text-tinta-suave">
          <span className="sm:hidden">Falta o aceite</span>
          <span className="hidden sm:inline">Falta aceitar os termos</span>
        </span>
      ) : (
        <span className="sr-only">, abrir o Perfil</span>
      )}
    </Link>
  );
}
