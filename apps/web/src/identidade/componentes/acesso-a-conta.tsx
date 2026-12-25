import Link from 'next/link';
import { headers } from 'next/headers';
import { buscarPropriaConta } from '../api';
import { CABECALHO_DO_CAMINHO, PERFIL, urlDeEntrarVoltandoA } from '../rotas';
import { LinkDosTermos } from './link-dos-termos';

/**
 * No cabeçalho de todas as páginas: "Entrar" para o visitante, o primeiro nome para quem entrou. Se a consulta falha,
 * a página aparece como a um visitante.
 */
export async function AcessoAConta() {
  const conta = await buscarPropriaConta();
  if (!conta || conta === 'falha') {
    return (
      <Link
        href={urlDeEntrarVoltandoA((await headers()).get(CABECALHO_DO_CAMINHO))}
        className="inline-flex min-h-11 items-center rounded-controle border-2 border-tinta px-4 font-bold transition-colors duration-150 ease-saida hover:bg-superficie active:bg-linha"
      >
        Entrar
      </Link>
    );
  }
  const nome = primeiroNome(conta.nome);
  if (conta.faltaAceite) {
    return (
      <LinkDosTermos className="group inline-flex min-h-11 min-w-11 flex-col items-end justify-center leading-tight">
        <span className="flex max-w-full items-center gap-2 font-bold">
          <Silhueta />
          <span className="max-w-36 truncate underline underline-offset-4 group-hover:decoration-2 sm:max-w-60">{nome}</span>
        </span>
        <span className="text-legenda text-tinta-suave">Falta aceitar os termos</span>
      </LinkDosTermos>
    );
  }
  return (
    <Link href={PERFIL} className="group inline-flex min-h-11 min-w-11 items-center justify-end gap-2 font-bold">
      <Silhueta />
      {/* Nome comprido termina em reticências; inteiro, ele está no Perfil. */}
      <span className="max-w-36 truncate underline underline-offset-4 group-hover:decoration-2 sm:max-w-60">{nome}</span>
      <span className="sr-only">, abrir o Perfil</span>
    </Link>
  );
}

function Silhueta() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
      <circle cx="10" cy="5.5" r="4.5" />
      <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
    </svg>
  );
}

const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0];
