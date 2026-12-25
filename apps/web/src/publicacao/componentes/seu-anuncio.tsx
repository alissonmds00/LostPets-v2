import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Compartilhar, type PropsDoCompartilhar } from './compartilhar';

interface Props {
  /** Ausente quando o estado do anúncio não permite editar. */
  editar?: string;
  /** Ausente logo depois de publicar, quando "Compartilhar" já está no alto, como ação principal. */
  compartilhamento?: Omit<PropsDoCompartilhar, 'secundario'>;
}

/** Para o anunciante, no lugar da explicação do contato (CA-53). */
export function SeuAnuncio({ editar, compartilhamento }: Props) {
  return (
    <section aria-labelledby="seu-anuncio" className="mt-8 bg-superficie p-5">
      <h2 id="seu-anuncio" className="text-titulo-cartao font-bold">
        Este anúncio é seu
      </h2>
      <p className="mt-2 text-pretty">
        Só você vê esta parte. O contato que você informou não aparece no anúncio, e ainda não pode ser pedido por
        ninguém.
      </p>
      {editar && (
        <Link href={editar} className={`${botao[compartilhamento ? 'principal' : 'secundario']} mt-5 w-full sm:w-auto sm:min-w-52`}>
          Editar anúncio
        </Link>
      )}
      {compartilhamento && (
        <div className={editar ? 'mt-3' : 'mt-5'}>
          <Compartilhar {...compartilhamento} secundario />
        </div>
      )}
    </section>
  );
}
