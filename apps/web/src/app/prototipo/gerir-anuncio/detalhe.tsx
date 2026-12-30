import Link from 'next/link';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from '@/anuncios/componentes/dados-do-anuncio';
import { Galeria } from '@/anuncios/componentes/galeria';
import { PalavraDoTipo } from '@/anuncios/componentes/palavra-do-tipo';
import { Seta } from '@/anuncios/componentes/seta';
import { descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { AGORA, detalhar, type MeuAnuncio } from './dados';
import { RecemPublicado } from './recem-publicado';
import { RAIZ_DO_PROTOTIPO } from './rotas';
import { SeuAnuncio } from './seu-anuncio';

/** A mesma montagem de `tela-detalhe`, com o bloco novo do anunciante. */
export function Detalhe({ meu, recemPublicado }: { meu: MeuAnuncio; recemPublicado?: boolean }) {
  const anuncio = detalhar(meu);
  const agora = new Date(AGORA);
  return (
    <>
      <div className="margem-pagina">
        <Link
          href={RAIZ_DO_PROTOTIPO}
          className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 lg:mb-4"
        >
          <Seta paraTras /> Todos os anúncios
        </Link>
        {recemPublicado && <RecemPublicado />}
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo tipo={anuncio.tipo} tempo={tempoDecorrido(anuncio, agora)} lugar={`${anuncio.bairro}, ${anuncio.cidade}`} />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <Galeria fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} />
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          <div className="mt-8">
            <DadosDoAnuncio linhas={[...linhasDoPet(anuncio), ...linhasDoLocal(anuncio, agora)]} />
          </div>
          <SeuAnuncio id={anuncio.id} recemPublicado={recemPublicado} />
        </div>
      </article>
    </>
  );
}
