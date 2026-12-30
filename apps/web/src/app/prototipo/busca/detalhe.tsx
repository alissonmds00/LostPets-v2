import { botao } from '@/anuncios/componentes/botao';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from '@/anuncios/componentes/dados-do-anuncio';
import { FUNDO_DO_TIPO, LETRA_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { Galeria } from '@/anuncios/componentes/galeria';
import { Seta } from '@/anuncios/componentes/seta';
import { ROTULO_DO_TIPO, descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { AGORA, type DetalheComDistancia } from './dados';
import { textoDaDistancia } from './distancia';

/** A `tela-detalhe` de hoje. Só muda a cabeça do cartaz. */
export function Detalhe({ anuncio }: { anuncio: DetalheComDistancia }) {
  return (
    <>
      <div className="margem-pagina">
        <a
          href="?estado=aparelho"
          className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 lg:mb-4"
        >
          <Seta paraTras /> Todos os anúncios
        </a>
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo anuncio={anuncio} />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <Galeria fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          <div className="mt-8">
            <DadosDoAnuncio linhas={[...linhasDoPet(anuncio), ...linhasDoLocal(anuncio, AGORA)]} />
          </div>
          <section aria-labelledby="contato" className="mt-8 bg-superficie p-5">
            <h2 id="contato" className="text-titulo-cartao font-bold">
              Contato do anunciante
            </h2>
            <p className="mt-2">Entre na sua conta para pedir o contato.</p>
            <p className="mt-2">Assim, o contato de quem anunciou não fica exposto a qualquer pessoa.</p>
            <a href="/entrar" className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}>
              Entrar
            </a>
          </section>
        </div>
      </article>
    </>
  );
}

/** A `palavra-do-tipo`, com a distância sob o bairro e a cidade. */
function PalavraDoTipo({ anuncio }: { anuncio: DetalheComDistancia }) {
  return (
    <div className={`px-4 pt-3 pb-3.5 ${FUNDO_DO_TIPO[anuncio.tipo]}`}>
      <div className="@container">
        <p
          className={`w-max text-[min(19.8cqi,6rem)] leading-none font-extrabold whitespace-nowrap uppercase ${LETRA_DO_TIPO[anuncio.tipo]}`}
        >
          {ROTULO_DO_TIPO[anuncio.tipo]}
        </p>
      </div>
      <p className="mt-2 flex justify-between gap-x-4 text-corpo font-bold">
        <span className="min-w-0">
          {anuncio.bairro}, {anuncio.cidade}
        </span>
        <span className="shrink-0">{tempoDecorrido(anuncio, AGORA)}</span>
      </p>
      {anuncio.distancia && (
        <p className={`text-corpo text-pretty ${anuncio.distancia.forma === 'centro_da_cidade' ? '' : 'font-bold'}`}>
          {textoDaDistancia(anuncio.distancia, anuncio.cidade)}
        </p>
      )}
    </div>
  );
}
