'use client';

import type { ComponentProps } from 'react';
import { botao } from '@/anuncios/componentes/botao';

interface Props extends Omit<ComponentProps<'button'>, 'className' | 'children'> {
  children: string;
  variante?: keyof typeof botao;
  /** Texto do andamento. Enquanto existe, o botão não aceita outro toque. */
  andamento?: string | false;
  /** Outra ação da mesma tela está em curso. */
  bloqueado?: boolean;
}

/** Botão com andamento. Usa `aria-disabled`, e não `disabled`, para não perder o foco. */
export function BotaoDeAcao({ children, variante = 'principal', andamento, bloqueado, onClick, type = 'button', ...resto }: Props) {
  const parado = Boolean(andamento) || bloqueado;
  return (
    <>
      {/* Fora do botão: dentro dele, o leitor de tela não anuncia a mudança. Antes dele, para não abrir espaço embaixo. */}
      <span role="status" className="sr-only">
        {andamento}
      </span>
      <button
        {...resto}
        type={type}
        aria-disabled={parado || undefined}
        onClick={(evento) => {
          if (parado) evento.preventDefault();
          else onClick?.(evento);
        }}
        className={`${botao[variante]} relative w-full overflow-hidden sm:w-auto sm:min-w-52`}
      >
        {andamento || children}
        {andamento && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
      </button>
    </>
  );
}
