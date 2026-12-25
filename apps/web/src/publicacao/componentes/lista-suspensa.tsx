import type { ComponentProps } from 'react';
import { CabecaDoCampo, descritoPor } from './cabeca-do-campo';
import { bordaDoCampo } from './estilos';

interface Props extends Omit<ComponentProps<'select'>, 'id' | 'className' | 'children'> {
  id: string;
  rotulo: string;
  ajuda?: string;
  erro?: string;
  opcoes: [valor: string, nome: string][];
}

/** A lista nativa do aparelho, para poucas dezenas de opções. */
export function ListaSuspensa({ id, rotulo, ajuda, erro, opcoes, ...entrada }: Props) {
  return (
    <div>
      <CabecaDoCampo id={id} rotulo={rotulo} ajuda={ajuda} erro={erro} />
      <div className="relative mt-2">
        <select
          {...entrada}
          id={id}
          aria-invalid={Boolean(erro) || undefined}
          aria-describedby={descritoPor(id, { ajuda, erro })}
          className={`${bordaDoCampo(Boolean(erro))} h-12 appearance-none pr-11`}
        >
          <option value="">Escolha</option>
          {opcoes.map(([valor, nome]) => (
            <option key={valor} value={valor}>
              {nome}
            </option>
          ))}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="pointer-events-none absolute top-4 right-4 size-4 fill-none stroke-tinta stroke-[2.5]"
        >
          <path d="m3 5.5 5 5 5-5" />
        </svg>
      </div>
    </div>
  );
}
