import Link from 'next/link';
import { FUNDO_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { FotoAnuncio } from '@/anuncios/componentes/foto-anuncio';
import { ROTULO_DO_TIPO, descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { Cobertura, MOTIVO_DA_COBERTURA } from './cobertura';
import { AGORA, LISTA, PRINCIPAL_COBERTA, type AnuncioPublico } from './dados';
import { irPara } from './rotas';

/** A lista pública, sem os filtros, que não mudam. */
export function Lista() {
  return (
    <>
      <h1 className="letra-cartaz margem-pagina pt-3 pb-6 text-titulo lg:pt-8 lg:pb-8 lg:text-titulo-grande">
        Pets perdidos, encontrados e para doação
      </h1>
      <ul className="mx-auto grid max-w-pagina grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3">
        {LISTA.map((anuncio) => (
          <li key={anuncio.id}>
            <CartaoAnuncio anuncio={anuncio} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** O `cartao-anuncio` real. Na foto coberta não há botão: o cartaz inteiro continua sendo o link do anúncio (CA-97). */
function CartaoAnuncio({ anuncio }: { anuncio: AnuncioPublico }) {
  const foto = anuncio.fotos[0]!;
  return (
    <article className="group relative">
      <div className={`flex items-center justify-between gap-3 px-4 py-2.5 ${FUNDO_DO_TIPO[anuncio.tipo]}`}>
        <p className="letra-cartaz text-faixa uppercase">{ROTULO_DO_TIPO[anuncio.tipo]}</p>
        <p className="shrink-0 text-corpo font-bold">{tempoDecorrido(anuncio, AGORA)}</p>
      </div>
      {foto.coberta ? (
        <Cobertura texto={`${MOTIVO_DA_COBERTURA} Abra o anúncio para ver.`} />
      ) : (
        <FotoAnuncio url={foto.url} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} prioridade />
      )}
      <div className="px-4 pt-3 md:px-0">
        <h2 className="text-titulo-cartao font-bold wrap-anywhere">
          <Link
            href={irPara(anuncio.id === PRINCIPAL_COBERTA.id ? 'detalhe-principal-coberta' : 'detalhe-segunda-coberta')}
            className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-3 group-hover:underline-offset-4 focus-visible:shadow-none focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-tinta"
          >
            {anuncio.titulo}
          </Link>
        </h2>
        <p className="mt-1 text-corpo wrap-anywhere text-tinta-suave">
          {anuncio.bairro}, {anuncio.cidade}
        </p>
      </div>
    </article>
  );
}
