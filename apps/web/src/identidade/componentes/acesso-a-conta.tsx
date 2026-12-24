import Link from 'next/link';
import { buscarPropriaConta } from '../api';
import { ENTRAR } from '../rotas';

/** No cabeçalho de todas as páginas: "Entrar" para o visitante, o primeiro nome para quem entrou. */
export async function AcessoAConta() {
  const conta = await buscarPropriaConta();
  if (!conta) {
    return (
      <Link
        href={ENTRAR}
        className="inline-flex min-h-11 items-center rounded-controle border-2 border-tinta px-4 font-bold transition-colors duration-150 ease-saida hover:bg-superficie active:bg-linha"
      >
        Entrar
      </Link>
    );
  }
  return (
    <p className="flex min-h-11 items-center gap-2 font-bold">
      <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
        <circle cx="10" cy="5.5" r="4.5" />
        <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
      </svg>
      {/* Nome comprido termina em reticências. */}
      <span className="max-w-36 truncate sm:max-w-60">{primeiroNome(conta.nome)}</span>
    </p>
  );
}

const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0];
