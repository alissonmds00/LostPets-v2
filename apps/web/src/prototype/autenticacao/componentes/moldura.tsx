import Link from 'next/link';
import type { ReactNode } from 'react';
import { primeiroNome } from '../regras';
import { RAIZ, urlDeEntrar, urlDoPerfil, urlDosTermos } from '../rotas';
import type { Conta } from '../tipos';

/** A `Moldura` das telas reais, com o acesso à conta no cabeçalho. O rodapé é só do protótipo. */
export function Moldura({ conta, children }: { conta?: Conta; children: ReactNode }) {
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
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-6">
        <Link
          href={RAIZ}
          className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao hover:underline hover:decoration-3 hover:underline-offset-4"
        >
          Lost Pets
        </Link>
        <AcessoAConta conta={conta} />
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

function AcessoAConta({ conta }: { conta?: Conta }) {
  if (!conta) {
    return (
      <Link
        href={urlDeEntrar()}
        className="inline-flex min-h-11 items-center rounded-controle border-2 border-tinta px-4 font-bold transition-colors duration-150 ease-saida hover:bg-superficie active:bg-linha"
      >
        Entrar
      </Link>
    );
  }
  return (
    <Link
      href={conta.faltaAceite ? urlDosTermos() : urlDoPerfil(conta.temSenha ? 'com-senha' : 'sem-senha')}
      className="group inline-flex min-h-11 min-w-11 flex-col items-end justify-center leading-tight"
    >
      <span className="flex max-w-full items-center gap-2 font-bold">
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
          <circle cx="10" cy="5.5" r="4.5" />
          <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
        </svg>
        {/* Nome comprido termina em reticências; inteiro, ele está no Perfil. */}
        <span className="max-w-36 truncate underline underline-offset-4 group-hover:decoration-2 sm:max-w-60">
          {primeiroNome(conta.nome)}
        </span>
      </span>
      {conta.faltaAceite ? (
        <span className="text-legenda text-tinta-suave">Falta aceitar os termos</span>
      ) : (
        <span className="sr-only">, abrir o Perfil</span>
      )}
    </Link>
  );
}
