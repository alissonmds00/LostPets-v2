import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import Link from 'next/link';
import { ContatoDoAnuncio } from '@/contato/componentes/contato-do-anuncio';
import { AvisoDaGravacao, BlocoDoAnunciante } from '@/publicacao/componentes/do-anunciante';
import type { SeuProprioAnuncio } from '../api-proprio';
import { RAIZ, urlDoAnuncio } from '../rotas';
import { descricaoDaFoto } from '../rotulos';
import { tempoDecorrido } from '../tempo-decorrido';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from './dados-do-anuncio';
import { FalhaAoCarregar } from './falha-ao-carregar';
import { Galeria } from './galeria';
import { LinhaDaDistancia } from './linha-da-distancia';
import { Moldura } from './moldura';
import { PalavraDoTipo } from './palavra-do-tipo';
import { Seta } from './seta';

/** `seu` vem preenchido só para o anunciante (CA-53). */
export function TelaDetalhe({ anuncio, seu }: { anuncio: DetalheDoAnuncio; seu: (SeuProprioAnuncio & { pedidos?: number }) | null }) {
  const agora = new Date();
  const doAnunciante = { id: anuncio.id, titulo: anuncio.titulo };
  return (
    <Moldura>
      <div className="margem-pagina">
        <Voltar />
        {seu && <AvisoDaGravacao {...doAnunciante} />}
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo
            tipo={anuncio.tipo}
            tempo={tempoDecorrido(anuncio, agora)}
            lugar={`${anuncio.bairro}, ${anuncio.cidade}`}
          >
            <LinhaDaDistancia distancia={anuncio.distancia} cidade={anuncio.cidade} />
          </PalavraDoTipo>
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <Galeria fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} doAnunciante={seu !== null} />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          {/* As quebras de linha são de quem escreveu o anúncio. */}
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          {seu ? <BlocoDoAnunciante {...doAnunciante} podeEditar={seu.podeEditar} pedidos={seu.pedidos} /> : <ContatoDoAnuncio anuncio={anuncio} />}
          <div className="mt-8">
            <DadosDoAnuncio linhas={[...linhasDoPet(anuncio), ...linhasDoLocal(anuncio, agora)]} />
          </div>
        </div>
      </article>
    </Moldura>
  );
}

/** O anúncio não veio (CA-14), o que é diferente de ele não estar disponível (CA-08). */
export function TelaFalhaDoDetalhe({ id }: { id: string }) {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Voltar />
        <FalhaAoCarregar href={urlDoAnuncio(id)} />
      </div>
    </Moldura>
  );
}

function Voltar() {
  return (
    <Link
      href={RAIZ}
      className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 lg:mb-4"
    >
      <Seta paraTras /> Todos os anúncios
    </Link>
  );
}
