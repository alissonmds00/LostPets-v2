'use client';

import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { compartilharLink } from '@/publicacao/compartilhar-link';
import { Compartilhar } from '@/publicacao/componentes/compartilhar';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { irPara } from './rotas';
import { rotuloDosPedidos } from './textos';

const LARGURA = 'w-full whitespace-nowrap sm:w-auto lg:w-full xl:w-auto xl:flex-1';

interface Props {
  titulo: string;
  link: string;
  /** `undefined` quando a contagem falhou: fica só o link (CA-92). */
  pedidos: number | undefined;
}

/** O `seu-anuncio` real, com a frase do contato trocada e o link para quem pediu logo abaixo dela. */
export function SeuAnuncio({ titulo, link, pedidos }: Props) {
  return (
    <section aria-labelledby="seu-anuncio" className="mt-8 bg-superficie p-5">
      <h2 id="seu-anuncio" className="text-titulo-cartao font-bold">
        Este anúncio é seu
      </h2>
      <p className="mt-2 text-pretty">
        Só você vê esta parte. O seu contato não aparece no anúncio: só quem tem conta pode pedir, e você vê quem pediu.
      </p>
      <Link href={irPara('quem-pediu')} className={`${LINK_DE_TEXTO} mt-1`}>
        {rotuloDosPedidos(pedidos)}
      </Link>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
        <Link href={irPara('fora')} className={`${botao.principal} ${LARGURA}`}>
          Editar anúncio
        </Link>
        <Link href={irPara('fora')} className={`${botao.secundario} ${LARGURA}`}>
          Encerrar anúncio
        </Link>
      </div>
      <div className="mt-2">
        <Compartilhar
          link={link}
          compartilhar={() => compartilharLink(titulo, link)}
          aoLado={
            <Link href={irPara('meus-anuncios')} className={LINK_DE_TEXTO}>
              Ver meus anúncios
            </Link>
          }
        />
      </div>
    </section>
  );
}
