'use client';

import { useEffect, useRef } from 'react';

/**
 * Ocupa o lugar do botão enquanto o envio corre: não há o que tocar duas vezes. O foco, que estava no botão, vai para o
 * andamento: o leitor de tela lê o começo e a porcentagem. A mudança para "Publicando" é avisada à parte, sem um aviso a
 * cada ponto.
 */
export function ProgressoDoEnvio({ porcentagem, editando }: { porcentagem: number; editando: boolean }) {
  const enviado = porcentagem >= 100;
  const texto = enviado ? (editando ? 'Salvando…' : 'Publicando…') : 'Enviando…';
  const andamento = useRef<HTMLDivElement>(null);
  useEffect(() => andamento.current?.focus({ preventScroll: true }), []);
  return (
    <div>
      <p role="status" className="sr-only">
        {enviado && (editando ? 'Salvando as alterações' : 'Publicando o anúncio')}
      </p>
      <div
        ref={andamento}
        tabIndex={-1}
        role="progressbar"
        aria-label={editando ? 'Envio das alterações' : 'Envio do anúncio'}
        aria-valuenow={porcentagem}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${texto} ${porcentagem}%`}
        className="relative flex min-h-12 items-center justify-between gap-4 overflow-hidden rounded-controle bg-superficie px-4 font-bold"
      >
        <span>{texto}</span>
        <span className="tabular-nums">{porcentagem}%</span>
        <span className="absolute inset-x-0 bottom-0 h-1.5 bg-linha">
          <span
            className="block h-full origin-left bg-tinta transition-transform duration-150 ease-saida"
            style={{ transform: `scaleX(${porcentagem / 100})` }}
          />
        </span>
      </div>
      <p className="mt-3 text-pretty text-tinta-suave">Não feche esta página. Com sinal fraco, pode levar até 1 minuto.</p>
    </div>
  );
}
