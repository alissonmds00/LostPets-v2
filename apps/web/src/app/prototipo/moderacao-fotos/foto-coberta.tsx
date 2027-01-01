'use client';

import type { Especie } from '@lost-pets/contracts';
import { useEffect, useRef } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { FotoAnuncio } from '@/anuncios/componentes/foto-anuncio';
import { Cobertura, MOTIVO_DA_COBERTURA } from './cobertura';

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

/** Tocar em qualquer ponto da cobertura revela. O foco vai para a foto, e o leitor de tela diz que ela apareceu; ao cobrir de novo, volta ao botão. */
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
      <div ref={foto} role="group" aria-label="Foto revelada" tabIndex={-1}>
        <FotoAnuncio url={url} descricao={descricao} especie={especie} prioridade />
      </div>
    );
  }
  return (
    <Cobertura titulo={titulo} texto={texto}>
      <button
        type="button"
        ref={verFoto}
        onClick={onRevelar}
        className={`${botao.secundario} mt-3 after:absolute after:inset-0`}
      >
        Ver a foto{numero && <span className="sr-only"> {numero}</span>}
      </button>
    </Cobertura>
  );
}
