import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { urlDeQuemPediu } from '@/contato/rotas';
import { rotuloDosPedidos } from '@/contato/textos-do-anunciante';
import { MEUS_ANUNCIOS, urlDeEditar, urlDeEncerrar } from '../rotas';
import { Compartilhar, type PropsDoCompartilhar } from './compartilhar';
import { LINK_DE_TEXTO } from './estilos';

interface Props {
  id: string;
  /** Vale também para encerrar: os dois dependem do mesmo estado. */
  podeEditar: boolean;
  /** Ausente quando a contagem falhou (CA-92). */
  pedidos?: number;
  /** Ausente logo depois de publicar, quando "Compartilhar" já está no alto, como ação principal. */
  compartilhamento?: Omit<PropsDoCompartilhar, 'aoLado'>;
}

/** Lado a lado só onde os dois cabem: a partir de 1024 px, o bloco fica na coluna estreita. */
const LARGURA = 'w-full whitespace-nowrap sm:w-auto lg:w-full xl:w-auto xl:flex-1';

/** Para o anunciante, no lugar da explicação do contato (CA-53). */
export function SeuAnuncio({ id, podeEditar, pedidos, compartilhamento }: Props) {
  const meusAnuncios = (
    <Link href={MEUS_ANUNCIOS} className={LINK_DE_TEXTO}>
      Ver meus anúncios
    </Link>
  );
  return (
    <section aria-labelledby="seu-anuncio" className="mt-8 bg-superficie p-5">
      <h2 id="seu-anuncio" className="text-titulo-cartao font-bold">
        Este anúncio é seu
      </h2>
      <p className="mt-2 text-pretty">
        Só você vê esta parte. O seu contato não aparece no anúncio: só quem tem conta pode pedir, e você vê quem pediu.
      </p>
      <Link href={urlDeQuemPediu(id)} className={`${LINK_DE_TEXTO} mt-1`}>
        {rotuloDosPedidos(pedidos)}
      </Link>
      {podeEditar && (
        <div className="mt-3 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Link href={urlDeEditar(id)} className={`${botao[compartilhamento ? 'principal' : 'secundario']} ${LARGURA}`}>
            Editar anúncio
          </Link>
          <Link href={urlDeEncerrar(id)} className={`${botao.secundario} ${LARGURA}`}>
            Encerrar anúncio
          </Link>
        </div>
      )}
      <div className={podeEditar ? 'mt-2' : 'mt-5'}>
        {compartilhamento ? <Compartilhar {...compartilhamento} aoLado={meusAnuncios} /> : meusAnuncios}
      </div>
    </section>
  );
}
