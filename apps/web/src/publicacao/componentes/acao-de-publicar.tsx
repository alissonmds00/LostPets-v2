import Link from 'next/link';

/**
 * Entrada do formulário no cabeçalho, para todos (CA-38). Divide a linha com a marca e o acesso à conta: abaixo de
 * 640 px usa a letra menor do filtro e, abaixo de 360 px, só o verbo.
 */
export function AcaoDePublicar({ href }: { href: string }) {
  return (
    <Link
      href={href}
      // Para o visitante, o destino é Entrar: buscado antes, valeria até depois do login.
      prefetch={false}
      aria-label="Publicar anúncio"
      className="inline-flex min-h-11 shrink-0 items-center rounded-controle bg-tinta px-3 text-legenda font-bold font-stretch-88% whitespace-nowrap text-fundo transition-colors duration-150 ease-saida hover:bg-tinta-suave active:bg-tinta sm:px-4 sm:text-corpo sm:font-stretch-100%"
    >
      Publicar<span className="hidden min-[22.5rem]:inline">&nbsp;anúncio</span>
    </Link>
  );
}
