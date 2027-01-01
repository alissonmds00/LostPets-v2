'use client';

import type { Especie } from '@lost-pets/contracts';
import { useEffect, useRef, type ReactNode } from 'react';
import { botao } from './botao';
import { FotoAnuncio } from './foto-anuncio';

export const MOTIVO_DA_COBERTURA = 'Pode mostrar um ferimento ou outra cena forte.';

/** No lugar da foto, um papel colado por cima dela. A foto nem é pedida ao servidor antes de ser revelada. */
export function Cobertura({ titulo = 'Foto coberta', texto, children }: { titulo?: string; texto: string; children?: ReactNode }) {
  return (
    <div className="relative flex aspect-4/3 w-full flex-col items-start justify-end border-2 border-tinta bg-superficie p-4 sm:p-5">
      <p className="letra-cartaz text-titulo">{titulo}</p>
      <p className="mt-1 max-w-[34ch] text-pretty">{texto}</p>
      {children}
    </div>
  );
}

interface Props {
  url: string;
  descricao: string;
  especie: Especie;
  revelada: boolean;
  onRevelar: () => void;
  titulo?: string;
  texto?: string;
  /** Qual foto, para o leitor de tela distinguir os botões. */
  numero?: number;
}

/**
 * Tocar em qualquer ponto da cobertura revela (CA-97). O foco vai para a foto, e o leitor de tela diz que ela
 * apareceu; ao cobrir de novo, volta ao botão.
 */
export function FotoCobrivel({ url, descricao, especie, revelada, onRevelar, titulo, texto = MOTIVO_DA_COBERTURA, numero }: Props) {
  const foto = useRef<HTMLDivElement>(null);
  const verFoto = useRef<HTMLButtonElement>(null);
  const antes = useRef(revelada);
  useEffect(() => {
    if (antes.current === revelada) return;
    antes.current = revelada;
    (foto.current ?? verFoto.current)?.focus({ preventScroll: true });
  }, [revelada]);

  if (revelada) {
    return (
      // O contorno do foco fica por dentro: por fora, a rolagem da galeria o cortaria.
      <div ref={foto} role="group" aria-label="Foto revelada" tabIndex={-1} className="focus-visible:-outline-offset-3">
        <FotoAnuncio url={url} descricao={descricao} especie={especie} prioridade />
      </div>
    );
  }
  return (
    <Cobertura titulo={titulo} texto={texto}>
      <button type="button" ref={verFoto} onClick={onRevelar} className={`${botao.secundario} mt-3 after:absolute after:inset-0`}>
        Ver a foto{numero && <span className="sr-only"> {numero}</span>}
      </button>
    </Cobertura>
  );
}
