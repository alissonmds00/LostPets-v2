'use client';

import type { Especie } from '@lost-pets/contracts';
import { useCallback, useState } from 'react';
import { ROTULO_DA_ESPECIE } from '../rotulos';

interface Props {
  url: string;
  descricao: string;
  especie: Especie;
  prioridade?: boolean;
}

/** Foto 4:3. Se não carregar, vira um espaço neutro com a espécie (CA-17). */
export function FotoAnuncio({ url, descricao, especie, prioridade = false }: Props) {
  const [falhou, setFalhou] = useState(false);

  // A imagem pode falhar antes da hidratação, quando o onError ainda não existe.
  const conferir = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0) setFalhou(true);
  }, []);

  if (falhou) {
    return (
      <div
        role="img"
        aria-label={`Foto indisponível. ${descricao}`}
        className="flex aspect-4/3 w-full flex-col items-center justify-center bg-superficie text-center"
      >
        <span className="letra-cartaz text-titulo">{especie === 'outro' ? 'Outro pet' : ROTULO_DA_ESPECIE[especie]}</span>
        <span className="text-legenda text-tinta-suave">A foto não carregou</span>
      </div>
    );
  }

  return (
    <img
      ref={conferir}
      src={url}
      alt={descricao}
      width={800}
      height={600}
      loading={prioridade ? 'eager' : 'lazy'}
      fetchPriority={prioridade ? 'high' : 'auto'}
      onError={() => setFalhou(true)}
      className="aspect-4/3 w-full bg-superficie object-cover"
    />
  );
}
