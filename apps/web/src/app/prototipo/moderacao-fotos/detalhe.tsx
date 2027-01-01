import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from '@/anuncios/componentes/dados-do-anuncio';
import { PalavraDoTipo } from '@/anuncios/componentes/palavra-do-tipo';
import { Seta } from '@/anuncios/componentes/seta';
import { descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { Bloco } from '@/contato/componentes/bloco';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { AGORA, type AnuncioPublico } from './dados';
import { Galeria } from './galeria';
import { irPara } from './rotas';

interface Props extends Pick<ComponentProps<typeof Galeria>, 'doAnunciante' | 'inicio' | 'reveladaNoInicio'> {
  anuncio: AnuncioPublico;
  /** Para quem anunciou, o bloco "Este anúncio é seu" no lugar do contato. */
  seu?: boolean;
  /** A confirmação logo depois de publicar. */
  aviso?: ReactNode;
}

/** Descartável: a montagem de `tela-detalhe`, com a galeria deste protótipo. Os blocos da direita não mudam. */
export function Detalhe({ anuncio, seu, aviso, ...galeria }: Props) {
  const semFotos = { ...anuncio, fotos: [] };
  return (
    <>
      <div className="margem-pagina">
        <Link href={irPara('lista')} className={`${LINK_DE_TEXTO} mb-2 lg:mb-4`}>
          <Seta paraTras /> Todos os anúncios
        </Link>
        {aviso && <div className="mb-6 lg:mb-10">{aviso}</div>}
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo tipo={anuncio.tipo} tempo={tempoDecorrido(anuncio, AGORA)} lugar={`${anuncio.bairro}, ${anuncio.cidade}`} />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <Galeria fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} {...galeria} />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          {seu ? <SeuAnuncio /> : <ContatoParaVisitante />}
          <div className="mt-8">
            <DadosDoAnuncio linhas={[...linhasDoPet(semFotos), ...linhasDoLocal(semFotos, AGORA)]} />
          </div>
        </div>
      </article>
    </>
  );
}

function ContatoParaVisitante() {
  return (
    <Bloco>
      <p className="mt-2">Entre na sua conta para pedir o contato.</p>
      <p className="mt-2">Assim, o contato de quem anunciou não fica exposto a qualquer pessoa.</p>
      <Link href={irPara('fora')} className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}>
        Entrar
      </Link>
    </Bloco>
  );
}

function SeuAnuncio() {
  return (
    <section aria-labelledby="seu-anuncio" className="mt-8 bg-superficie p-5">
      <h2 id="seu-anuncio" className="text-titulo-cartao font-bold">
        Este anúncio é seu
      </h2>
      <p className="mt-2 text-pretty">
        Só você vê esta parte. O seu contato não aparece no anúncio: só quem tem conta pode pedir, e você vê quem pediu.
      </p>
      <Link href={irPara('editar-ativo')} className={`${botao.secundario} mt-4 w-full`}>
        Editar anúncio
      </Link>
      <Link href={irPara('meus-anuncios')} className={`${LINK_DE_TEXTO} mt-2`}>
        Ver meus anúncios
      </Link>
    </section>
  );
}
