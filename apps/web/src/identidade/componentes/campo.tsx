'use client';

import { useState, type ComponentProps } from 'react';
import { bordaDoCampo, CabecaDoCampo, descritoPor } from './partes-do-campo';

interface Props extends Omit<ComponentProps<'input'>, 'id' | 'className'> {
  id: string;
  rotulo: string;
  ajuda?: string;
  erro?: string;
  /** Marca o campo sem texto próprio: o motivo está no elemento com este id. */
  erroEm?: string;
}

/**
 * Rótulo, regra, erro e campo, nesta ordem: o erro fica acima do campo para o teclado
 * do celular não o cobrir. O erro muda a espessura da borda e traz ícone e texto.
 */
export function Campo({ id, rotulo, ajuda, erro, erroEm, type = 'text', ...entrada }: Props) {
  const [visivel, setVisivel] = useState(false);
  const senha = type === 'password';
  const invalido = Boolean(erro ?? erroEm);
  const descricao = [erroEm, descritoPor(id, { ajuda, erro })].filter(Boolean).join(' ');

  return (
    <div>
      <CabecaDoCampo id={id} rotulo={rotulo} ajuda={ajuda} erro={erro} />
      <div className="mt-2 flex gap-2">
        <input
          {...entrada}
          id={id}
          type={senha && visivel ? 'text' : type}
          aria-invalid={invalido || undefined}
          aria-describedby={descricao || undefined}
          className={`${bordaDoCampo(invalido)} h-12`}
        />
        {senha && (
          <button
            type="button"
            onClick={() => setVisivel(!visivel)}
            aria-controls={id}
            className="min-h-12 min-w-22 shrink-0 rounded-controle font-bold underline underline-offset-4 hover:bg-superficie"
          >
            {visivel ? 'Ocultar' : 'Mostrar'}
            <span className="sr-only"> {rotulo.toLowerCase()}</span>
          </button>
        )}
      </div>
    </div>
  );
}
