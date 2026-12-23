import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import Link from 'next/link';
import { RAIZ } from '../rotas';
import { ROTULO_DA_ESPECIE, ROTULO_DO_PORTE, ROTULO_DO_SEXO, descricaoDaFoto } from '../rotulos';
import { FotoAnuncio } from './foto-anuncio';
import { Moldura } from './moldura';
import { PalavraDoTipo } from './palavra-do-tipo';
import { Seta } from './seta';

export function TelaDetalhe({ anuncio }: { anuncio: DetalheDoAnuncio }) {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Link
          href={RAIZ}
          className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 lg:mb-4"
        >
          <Seta paraTras /> Todos os anúncios
        </Link>
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo tipo={anuncio.tipo} lugar={`${anuncio.bairro}, ${anuncio.cidade}`} />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <FotoAnuncio
              url={anuncio.fotos[0]!}
              descricao={descricaoDaFoto(anuncio)}
              especie={anuncio.especie}
              prioridade
            />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          {/* As quebras de linha são de quem escreveu o anúncio. */}
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          <Caracteristicas anuncio={anuncio} />
        </div>
      </article>
    </Moldura>
  );
}

function Caracteristicas({ anuncio }: { anuncio: DetalheDoAnuncio }) {
  const linhas: [string, string | undefined][] = [
    ['Nome', anuncio.nome],
    ['Espécie', ROTULO_DA_ESPECIE[anuncio.especie]],
    ['Sexo', anuncio.sexo && ROTULO_DO_SEXO[anuncio.sexo]],
    ['Porte', anuncio.porte && ROTULO_DO_PORTE[anuncio.porte]],
    ['Cor', anuncio.cor],
    ['Local', `${anuncio.bairro}, ${anuncio.cidade}, ${anuncio.uf}`],
    ['Ponto de referência', anuncio.pontoDeReferencia],
  ];
  return (
    <dl className="mt-8 border-t-2 border-tinta">
      {linhas.map(
        ([rotulo, valor]) =>
          valor && (
            <div key={rotulo} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 border-b border-linha py-2.5">
              <dt className="text-tinta-suave">{rotulo}</dt>
              <dd className="font-semibold">{valor}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
