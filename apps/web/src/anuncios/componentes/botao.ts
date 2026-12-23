const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-controle px-4 text-corpo sm:px-5 font-bold ' +
  'transition-colors duration-150 ease-saida aria-disabled:cursor-default';

/** Classes de botão: servem para `<button>` e para `<Link>`. */
export const botao = {
  principal: `${BASE} bg-tinta text-fundo hover:bg-tinta-suave active:bg-tinta aria-disabled:bg-superficie aria-disabled:text-tinta-suave`,
  secundario: `${BASE} border-2 border-tinta bg-fundo text-tinta hover:bg-superficie active:bg-linha aria-disabled:border-linha aria-disabled:bg-fundo aria-disabled:text-tinta-suave`,
} as const;
