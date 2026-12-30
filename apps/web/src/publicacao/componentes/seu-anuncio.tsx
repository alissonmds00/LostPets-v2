import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { urlDeEditar, urlDeEncerrar } from '../rotas';
import { Compartilhar, type PropsDoCompartilhar } from './compartilhar';

interface Props {
  id: string;
  /** Vale também para encerrar: os dois dependem do mesmo estado. */
  podeEditar: boolean;
  /** Ausente logo depois de publicar, quando "Compartilhar" já está no alto, como ação principal. */
  compartilhamento?: Omit<PropsDoCompartilhar, 'secundario'>;
}

/** Lado a lado só onde os dois cabem: a partir de 1024 px, o bloco fica na coluna estreita. */
const LARGURA = 'w-full whitespace-nowrap sm:w-auto lg:w-full xl:w-auto xl:flex-1';

/** Para o anunciante, no lugar da explicação do contato (CA-53). */
export function SeuAnuncio({ id, podeEditar, compartilhamento }: Props) {
  return (
    <section aria-labelledby="seu-anuncio" className="mt-8 bg-superficie p-5">
      <h2 id="seu-anuncio" className="text-titulo-cartao font-bold">
        Este anúncio é seu
      </h2>
      <p className="mt-2 text-pretty">
        Só você vê esta parte. O contato que você informou não aparece no anúncio, e ainda não pode ser pedido por
        ninguém.
      </p>
      {podeEditar && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Link href={urlDeEditar(id)} className={`${botao[compartilhamento ? 'principal' : 'secundario']} ${LARGURA}`}>
            Editar anúncio
          </Link>
          <Link href={urlDeEncerrar(id)} className={`${botao.secundario} ${LARGURA}`}>
            Encerrar anúncio
          </Link>
        </div>
      )}
      {compartilhamento && (
        <div className={podeEditar ? 'mt-3' : 'mt-5'}>
          <Compartilhar {...compartilhamento} secundario />
        </div>
      )}
    </section>
  );
}
