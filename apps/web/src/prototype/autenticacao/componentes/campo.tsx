'use client';

import { useState, type ComponentProps } from 'react';
import { Icone } from '@/identidade/componentes/icone';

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
  const descricao = [erroEm, erro && `${id}-erro`, ajuda && `${id}-ajuda`].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {rotulo}
      </label>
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
      <div className="mt-2 flex gap-2">
        <input
          {...entrada}
          id={id}
          type={senha && visivel ? 'text' : type}
          aria-invalid={invalido || undefined}
          aria-describedby={descricao || undefined}
          className={`h-12 w-full min-w-0 rounded-controle bg-fundo text-corpo transition-colors duration-150 ease-saida ${
            invalido ? 'border-4 border-tinta px-2.5' : 'border-2 border-contorno px-3 hover:border-tinta'
          }`}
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
