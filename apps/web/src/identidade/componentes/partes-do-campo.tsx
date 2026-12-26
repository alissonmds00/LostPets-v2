import { Icone } from './icone';

interface Props {
  id: string;
  rotulo: string;
  ajuda?: string;
  erro?: string;
}

/** O que o `Campo` e os controles que não são uma linha de texto têm em comum: rótulo, regra, erro e borda. */
export function CabecaDoCampo({ id, rotulo, ajuda, erro }: Props) {
  return (
    <>
      <label htmlFor={id} className="block font-bold">
        {rotulo}
      </label>
      <AjudaEErro id={id} ajuda={ajuda} erro={erro} />
    </>
  );
}

export function AjudaEErro({ id, ajuda, erro }: Omit<Props, 'rotulo'>) {
  return (
    <>
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-legenda text-pretty text-tinta-suave">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="mt-2 flex gap-2 font-bold">
          <Icone tipo="erro" />
          <span className="min-w-0">{erro}</span>
        </p>
      )}
    </>
  );
}

export function descritoPor(id: string, { ajuda, erro }: { ajuda?: string; erro?: string }): string | undefined {
  return [erro && `${id}-erro`, ajuda && `${id}-ajuda`].filter(Boolean).join(' ') || undefined;
}

/** Mais grossa com erro, sem mudar a altura. */
export function bordaDoCampo(invalido: boolean): string {
  return `w-full min-w-0 rounded-controle bg-fundo text-corpo transition-colors duration-150 ease-saida ${
    invalido ? 'border-4 border-tinta px-2.5' : 'border-2 border-contorno px-3 hover:border-tinta'
  }`;
}
