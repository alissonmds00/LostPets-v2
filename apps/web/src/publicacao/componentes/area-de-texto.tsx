import type { ComponentProps } from 'react';
import { CabecaDoCampo, descritoPor } from './cabeca-do-campo';
import { bordaDoCampo } from './estilos';

interface Props extends Omit<ComponentProps<'textarea'>, 'id' | 'className'> {
  id: string;
  rotulo: string;
  ajuda?: string;
  erro?: string;
}

/** Cresce com o texto onde o navegador permite; nos outros, tem rolagem. */
export function AreaDeTexto({ id, rotulo, ajuda, erro, ...entrada }: Props) {
  return (
    <div>
      <CabecaDoCampo id={id} rotulo={rotulo} ajuda={ajuda} erro={erro} />
      <textarea
        rows={6}
        {...entrada}
        id={id}
        aria-invalid={Boolean(erro) || undefined}
        aria-describedby={descritoPor(id, { ajuda, erro })}
        className={`${bordaDoCampo(Boolean(erro))} mt-2 block field-sizing-content max-h-120 min-h-40 py-2.5`}
      />
    </div>
  );
}
