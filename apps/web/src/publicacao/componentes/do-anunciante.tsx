'use client';

// O que o detalhe mostra só ao anunciante (CA-53). Quem renderiza isto já sabe que o anúncio é de quem visita.
import { useEffect, useState } from 'react';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { compartilharLink } from '../compartilhar-link';
import { esquecerRecemGravado, recemGravado, type Gravacao } from '../recem-gravado';
import { urlDeEditar } from '../rotas';
import { AlteracoesSalvas } from './alteracoes-salvas';
import { AnuncioPublicado } from './anuncio-publicado';
import { SeuAnuncio } from './seu-anuncio';

interface Props {
  id: string;
  titulo: string;
}

/** Lido na montagem e esquecido depois dela: os dois blocos da mesma tela leem o mesmo, e a volta a ela, não. */
function useRecemGravado(id: string): Gravacao | undefined {
  const [recem] = useState(() => recemGravado(id));
  useEffect(esquecerRecemGravado, []);
  return recem;
}

function compartilhamentoDe({ id, titulo }: Props) {
  // No servidor não há endereço, e o link só aparece depois de um toque.
  const link = typeof window === 'undefined' ? '' : new URL(urlDoAnuncio(id), window.location.origin).href;
  return { link, compartilhar: () => compartilharLink(titulo, link) };
}

/** No alto, logo depois de publicar ou de salvar uma edição. */
export function AvisoDaGravacao(props: Props) {
  const recem = useRecemGravado(props.id);
  if (!recem) return null;
  return (
    <div className="mb-6 lg:mb-10">
      {recem === 'editado' ? <AlteracoesSalvas /> : <AnuncioPublicado {...compartilhamentoDe(props)} />}
    </div>
  );
}

/** No lugar da explicação do contato. */
export function BlocoDoAnunciante({ podeEditar, ...props }: Props & { podeEditar: boolean }) {
  const recem = useRecemGravado(props.id);
  return (
    <SeuAnuncio
      editar={podeEditar ? urlDeEditar(props.id) : undefined}
      compartilhamento={recem === 'publicado' ? undefined : compartilhamentoDe(props)}
    />
  );
}
