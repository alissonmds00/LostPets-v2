import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import Link from 'next/link';
import { buscarPropriaConta } from '@/identidade/api';
import { ENTRAR, urlComOrigem } from '@/identidade/rotas';
import { AvisoDaGravacao, BlocoDoAnunciante } from '@/publicacao/componentes/do-anunciante';
import type { SeuProprioAnuncio } from '../api-proprio';
import { textoDaDistancia } from '../distancia';
import { RAIZ, urlDoAnuncio } from '../rotas';
import { descricaoDaFoto } from '../rotulos';
import { tempoDecorrido } from '../tempo-decorrido';
import { botao } from './botao';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from './dados-do-anuncio';
import { FalhaAoCarregar } from './falha-ao-carregar';
import { Galeria } from './galeria';
import { Moldura } from './moldura';
import { PalavraDoTipo } from './palavra-do-tipo';
import { Seta } from './seta';

/** `seu` vem preenchido só para o anunciante (CA-53). */
export function TelaDetalhe({ anuncio, seu }: { anuncio: DetalheDoAnuncio; seu: SeuProprioAnuncio | null }) {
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
            {anuncio.distancia && (
              <p
                className={`text-corpo text-pretty wrap-anywhere ${anuncio.distancia.forma === 'centro_da_cidade' ? '' : 'font-bold'}`}
              >
                {textoDaDistancia(anuncio.distancia, anuncio.cidade)}
              </p>
            )}
          </PalavraDoTipo>
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <Galeria fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          {/* As quebras de linha são de quem escreveu o anúncio. */}
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          <div className="mt-8">
            <DadosDoAnuncio linhas={[...linhasDoPet(anuncio), ...linhasDoLocal(anuncio, agora)]} />
          </div>
          {seu ? <BlocoDoAnunciante {...doAnunciante} podeEditar={seu.podeEditar} /> : <Contato anuncioId={anuncio.id} />}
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

/**
 * O contato não vem na resposta pública; aqui só se explica como ele é obtido (CA-34). Se a conta não puder ser
 * consultada, a explicação é a de um visitante.
 */
async function Contato({ anuncioId }: { anuncioId: string }) {
  const conta = await buscarPropriaConta();
  const entrou = conta !== null && conta !== 'falha';
  return (
    <section aria-labelledby="contato" className="mt-8 bg-superficie p-5">
      <h2 id="contato" className="text-titulo-cartao font-bold">
        Contato do anunciante
      </h2>
      {entrou ? (
        <p className="mt-2">O pedido de contato ainda não está disponível. Quando estiver, ele vai aparecer aqui.</p>
      ) : (
        <>
          <p className="mt-2">Entre na sua conta para pedir o contato.</p>
          <p className="mt-2">Assim, o contato de quem anunciou não fica exposto a qualquer pessoa.</p>
          <Link
            href={urlComOrigem(ENTRAR, urlDoAnuncio(anuncioId))}
            className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}
          >
            Entrar
          </Link>
        </>
      )}
    </section>
  );
}
