'use client';

// O que o detalhe mostra só ao anunciante (CA-53). Quem renderiza isto já sabe que o anúncio é de quem visita.
import { useEffect, useState } from 'react';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { compartilharLink } from '../compartilhar-link';
import { ehRecemPublicado, esquecerRecemPublicado } from '../recem-publicado';
import { AnuncioPublicado } from './anuncio-publicado';
import { SeuAnuncio } from './seu-anuncio';

interface Props {
  id: string;
  titulo: string;
}

/** Lido na montagem e esquecido depois dela: os dois blocos da mesma tela leem o mesmo, e a volta a ela, não. */
function useRecemPublicado(id: string): boolean {
  const [recem] = useState(() => ehRecemPublicado(id));
  useEffect(esquecerRecemPublicado, []);
  return recem;
}

function compartilhamentoDe({ id, titulo }: Props) {
  // No servidor não há endereço, e o link só aparece depois de um toque.
  const link = typeof window === 'undefined' ? '' : new URL(urlDoAnuncio(id), window.location.origin).href;
  return { link, compartilhar: () => compartilharLink(titulo, link) };
}

/** No alto, logo depois de publicar. */
export function AvisoDePublicacao(props: Props) {
  if (!useRecemPublicado(props.id)) return null;
  return (
    <div className="mb-6 lg:mb-10">
      <AnuncioPublicado {...compartilhamentoDe(props)} />
    </div>
  );
}

/** No lugar da explicação do contato. */
export function BlocoDoAnunciante(props: Props) {
  const recem = useRecemPublicado(props.id);
  return <SeuAnuncio compartilhamento={recem ? undefined : compartilhamentoDe(props)} />;
}
