'use client';

import type { ItemDaLista } from '@lost-pets/contracts';
import Link, { useLinkStatus } from 'next/link';
import { urlDoAnuncio } from '../rotas';
import { ROTULO_DO_TIPO, descricaoDaFoto } from '../rotulos';
import { tempoDecorrido } from '../tempo-decorrido';
import { FUNDO_DO_TIPO } from './estilo-do-tipo';
import { FotoAnuncio } from './foto-anuncio';
import { Cobertura, MOTIVO_DA_COBERTURA } from './foto-coberta';
import { LinhaDaDistancia } from './linha-da-distancia';

interface Props {
  anuncio: ItemDaLista;
  /** O instante do servidor, para o texto servido e o do navegador saírem iguais. */
  agora: Date;
  prioridade?: boolean;
}

export function CartaoAnuncio({ anuncio, agora, prioridade }: Props) {
  return (
    <article className="group relative">
      <div className={`flex items-center justify-between gap-3 px-4 py-2.5 ${FUNDO_DO_TIPO[anuncio.tipo]}`}>
        <p className="letra-cartaz text-faixa uppercase">{ROTULO_DO_TIPO[anuncio.tipo]}</p>
        <p className="shrink-0 text-corpo font-bold">{tempoDecorrido(anuncio, agora)}</p>
      </div>
      {/* Sem botão: o cartaz inteiro continua sendo o link do anúncio (CA-97). */}
      {anuncio.fotoPrincipalCoberta ? (
        <Cobertura texto={`${MOTIVO_DA_COBERTURA} Abra o anúncio para ver.`} />
      ) : (
        <FotoAnuncio
          url={anuncio.fotoPrincipal}
          descricao={descricaoDaFoto(anuncio)}
          especie={anuncio.especie}
          prioridade={prioridade}
        />
      )}
      <div className="px-4 pt-3 md:px-0">
        <h2 className="text-titulo-cartao font-bold wrap-anywhere">
          {/* O link cobre o cartaz inteiro; o texto continua sendo só o título. */}
          <Link
            href={urlDoAnuncio(anuncio.id)}
            data-anuncio={anuncio.id}
            className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-3 group-hover:underline-offset-4 focus-visible:shadow-none focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-tinta"
          >
            {anuncio.titulo}
            <IndicadorDeAbertura />
          </Link>
        </h2>
        <p className="mt-1 text-corpo wrap-anywhere text-tinta-suave">
          {anuncio.bairro}, {anuncio.cidade}
        </p>
        <LinhaDaDistancia distancia={anuncio.distancia} cidade={anuncio.cidade} classeDoCentro="text-tinta-suave" />
      </div>
    </article>
  );
}

/*
 * O andamento fica no cartaz tocado, e não em um loading.tsx: com streaming, a
 * página de anúncio indisponível responderia 200 em vez de 404 (CA-08).
 */
function IndicadorDeAbertura() {
  const { pending } = useLinkStatus();
  // A região existe antes do texto: o leitor de tela só anuncia o que muda dentro dela.
  return (
    <span role="status">
      {pending && (
        <span className="absolute inset-x-0 top-0 flex h-12.5 flex-col justify-center bg-tinta px-4 text-corpo font-bold text-fundo">
          Abrindo o anúncio…
          <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />
        </span>
      )}
    </span>
  );
}
