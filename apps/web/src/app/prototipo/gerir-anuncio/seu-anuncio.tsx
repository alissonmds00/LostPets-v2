'use client';

import Link from 'next/link';
import { useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { irPara } from './rotas';

/**
 * O bloco do anunciante com quatro saídas em três pesos: corrigir (cheio), encerrar (borda) e, em texto, compartilhar e
 * ir para "Meus anúncios". Em `recemPublicado`, "Compartilhar" já é a ação principal no alto da tela.
 */
export function SeuAnuncio({ id, recemPublicado }: { id: string; recemPublicado?: boolean }) {
  const [copiado, setCopiado] = useState(false);
  const largura = 'w-full sm:w-auto lg:w-full xl:w-auto xl:flex-1';
  return (
    <section aria-labelledby="seu-anuncio" className="mt-8 bg-superficie p-5">
      <h2 id="seu-anuncio" className="text-titulo-cartao font-bold">
        Este anúncio é seu
      </h2>
      <p className="mt-2 text-pretty">
        Só você vê esta parte. O contato que você informou não aparece no anúncio, e ainda não pode ser pedido por
        ninguém.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
        <Link
          href={irPara('editar', { anuncio: id })}
          className={`${botao[recemPublicado ? 'secundario' : 'principal']} ${largura} whitespace-nowrap`}
        >
          Editar anúncio
        </Link>
        <Link href={irPara('encerrar', { anuncio: id })} className={`${botao.secundario} ${largura} whitespace-nowrap`}>
          Encerrar anúncio
        </Link>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-6">
        {!recemPublicado && (
          <button type="button" onClick={() => setCopiado(true)} className={LINK_DE_TEXTO}>
            Compartilhar
          </button>
        )}
        <Link href={irPara('lista')} className={LINK_DE_TEXTO}>
          Ver meus anúncios
        </Link>
      </div>
      <p role="status" className={copiado ? 'mt-2 font-bold' : ''}>
        {copiado && 'Link copiado. Cole na conversa ou no grupo.'}
      </p>
    </section>
  );
}
