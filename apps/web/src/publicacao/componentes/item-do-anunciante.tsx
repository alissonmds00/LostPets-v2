'use client';

import type { ItemDosProprios } from '@lost-pets/contracts';
import Link, { useLinkStatus } from 'next/link';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { ROTULO_DO_DESFECHO, ROTULO_DO_ESTADO, cidadeComUf } from '@/anuncios/rotulos';
import { diaPorExtenso } from '@/anuncios/tempo-decorrido';
import type { ItemComPedidos } from '@/contato/api-da-contagem';
import { urlDeQuemPediu } from '@/contato/rotas';
import { rotuloDosPedidos } from '@/contato/textos-do-anunciante';
import { urlDeEditar, urlDeEncerrar } from '../rotas';
import { CartazPequeno } from './cartaz-pequeno';
import { LINK_DE_TEXTO } from './estilos';

interface Props {
  anuncio: ItemComPedidos;
  /** O instante do servidor, para o texto servido e o do navegador saírem iguais. */
  agora: Date;
}

/**
 * Uma linha de "Meus anúncios" (CA-76). Só o título que abre a página pública é um link, sublinhado; nos outros, o
 * texto do estado diz por que não abre.
 */
export function ItemDoAnunciante({ anuncio, agora }: Props) {
  const { id, tipo, titulo, estado, podeEditar, podeEncerrar } = anuncio;
  const apoio = textoDeApoio(anuncio, agora);
  return (
    <article className="group relative grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 border-b border-linha py-5 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6 lg:grid-cols-[10rem_minmax(0,1.5fr)_minmax(0,1fr)_11rem] lg:gap-x-8 lg:py-6">
      <CartazPequeno tipo={tipo} foto={anuncio.fotoPrincipal} />
      {/* A partir de 1024 px, as três partes viram colunas. */}
      <div className="min-w-0 lg:contents">
        <div className="min-w-0">
          <h2 className="leading-snug font-bold wrap-anywhere lg:text-titulo-cartao">
            {estado === 'ativo' ? (
              // O link cobre a linha; as ações ficam por cima dele.
              <Link
                href={urlDoAnuncio(id)}
                className="underline underline-offset-4 group-hover:decoration-2 after:absolute after:inset-0 focus-visible:shadow-none focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-tinta"
              >
                {titulo}
                <Abrindo />
              </Link>
            ) : (
              titulo
            )}
          </h2>
          <p className="mt-1 text-legenda text-pretty wrap-break-word text-tinta-suave lg:text-corpo">
            {cidadeComUf(anuncio)}
            <span className="block">Publicado em {diaPorExtenso(anuncio.publicadoEm, agora)}</span>
          </p>
        </div>
        <div className="mt-2 min-w-0 lg:mt-0">
          <p className="font-bold">
            <span className="sr-only">Estado: </span>
            {ROTULO_DO_ESTADO[estado]}
          </p>
          {apoio && <p className="text-legenda text-pretty lg:text-corpo">{apoio}</p>}
          {/* Por cima do link do título, que cobre a linha. */}
          <Link href={urlDeQuemPediu(id)} className={`${LINK_DE_TEXTO} relative`}>
            {rotuloDosPedidos(anuncio.pedidos)}
            <span className="sr-only">: {titulo}</span>
          </Link>
        </div>
        {(podeEditar || podeEncerrar) && (
          <p className="relative mt-1 flex w-fit gap-x-6 self-start lg:-mt-2 lg:justify-self-end">
            {podeEditar && (
              <Link href={urlDeEditar(id)} className={LINK_DE_TEXTO}>
                Editar<span className="sr-only"> {titulo}</span>
              </Link>
            )}
            {podeEncerrar && (
              <Link href={urlDeEncerrar(id)} className={LINK_DE_TEXTO}>
                Encerrar<span className="sr-only"> {titulo}</span>
              </Link>
            )}
          </p>
        )}
      </div>
    </article>
  );
}

function textoDeApoio({ estado, desfecho, encerradoEm }: ItemDosProprios, agora: Date): string | undefined {
  switch (estado) {
    case 'em_analise':
      return 'Estamos conferindo as fotos. Ainda não aparece para ninguém.';
    case 'encerrado':
      return desfecho && encerradoEm && `${ROTULO_DO_DESFECHO[desfecho]}, em ${diaPorExtenso(encerradoEm, agora)}.`;
    case 'expirado':
      return 'Saiu do ar pelo prazo.';
    case 'suspenso':
      return 'Retirado do ar pela administração.';
  }
}

function Abrindo() {
  const { pending } = useLinkStatus();
  // A região existe antes do texto: o leitor de tela só anuncia o que muda dentro dela.
  return (
    <span role="status">
      {pending && <span className="block text-legenda text-tinta-suave">Abrindo o anúncio…</span>}
    </span>
  );
}
