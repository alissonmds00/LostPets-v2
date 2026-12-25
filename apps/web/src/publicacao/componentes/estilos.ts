/** Ação secundária em texto: "Voltar", "Alterar", "Remover". */
export const LINK_DE_TEXTO =
  'inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 ' +
  'aria-disabled:cursor-default aria-disabled:text-tinta-suave aria-disabled:no-underline';

/** A mesma borda do `Campo`: mais grossa com erro, sem mudar a altura. */
export function bordaDoCampo(invalido: boolean): string {
  return `w-full min-w-0 rounded-controle bg-fundo text-corpo transition-colors duration-150 ease-saida ${
    invalido ? 'border-4 border-tinta px-2.5' : 'border-2 border-contorno px-3 hover:border-tinta'
  }`;
}
