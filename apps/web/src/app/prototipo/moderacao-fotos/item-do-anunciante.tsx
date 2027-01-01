import type { ItemDosProprios } from '@lost-pets/contracts';
import Link from 'next/link';
import { ROTULO_DO_DESFECHO, ROTULO_DO_ESTADO, cidadeComUf } from '@/anuncios/rotulos';
import { diaPorExtenso } from '@/anuncios/tempo-decorrido';
import { CartazPequeno } from '@/publicacao/componentes/cartaz-pequeno';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { AGORA } from './dados';
import { irPara } from './rotas';
import { rotuloDosPedidos } from '@/contato/textos-do-anunciante';

/** O `item-do-anunciante` real. Muda só o texto de Em análise, o mesmo para qualquer motivo (CA-107). */
export function ItemDoAnunciante({ anuncio, pedidos }: { anuncio: ItemDosProprios; pedidos: number | undefined }) {
  const { tipo, titulo, estado, desfecho, encerradoEm, podeEditar, podeEncerrar } = anuncio;
  const apoio = {
    ativo: undefined,
    em_analise: 'Estamos conferindo as fotos. Ainda não aparece para ninguém.',
    encerrado: desfecho && encerradoEm && `${ROTULO_DO_DESFECHO[desfecho]}, em ${diaPorExtenso(encerradoEm, AGORA)}.`,
    expirado: 'Saiu do ar pelo prazo.',
    suspenso: 'Retirado do ar pela administração.',
  }[estado];
  return (
    <article className="group relative grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 border-b border-linha py-5 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6 lg:grid-cols-[10rem_minmax(0,1.5fr)_minmax(0,1fr)_11rem] lg:gap-x-8 lg:py-6">
      <CartazPequeno tipo={tipo} foto={anuncio.fotoPrincipal} />
      <div className="min-w-0 lg:contents">
        <div className="min-w-0">
          <h2 className="leading-snug font-bold wrap-anywhere lg:text-titulo-cartao">
            {estado === 'ativo' ? (
              <Link
                href={irPara('seu-aberta')}
                className="underline underline-offset-4 group-hover:decoration-2 after:absolute after:inset-0 focus-visible:shadow-none focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-tinta"
              >
                {titulo}
              </Link>
            ) : (
              titulo
            )}
          </h2>
          <p className="mt-1 text-legenda text-pretty wrap-break-word text-tinta-suave lg:text-corpo">
            {cidadeComUf(anuncio)}
            <span className="block">Publicado em {diaPorExtenso(anuncio.publicadoEm, AGORA)}</span>
          </p>
        </div>
        <div className="mt-2 min-w-0 lg:mt-0">
          <p className="font-bold">
            <span className="sr-only">Estado: </span>
            {ROTULO_DO_ESTADO[estado]}
          </p>
          {apoio && <p className="text-legenda text-pretty lg:text-corpo">{apoio}</p>}
          {/* Por cima do link do título, que cobre a linha. */}
          <Link href={irPara('fora')} className={`${LINK_DE_TEXTO} relative`}>
            {rotuloDosPedidos(pedidos)}
            <span className="sr-only">: {titulo}</span>
          </Link>
        </div>
        {(podeEditar || podeEncerrar) && (
          <p className="relative flex w-fit gap-x-6 self-start lg:-mt-2 lg:justify-self-end">
            {podeEditar && (
              <Link href={irPara(estado === 'ativo' ? 'editar-ativo' : 'editar-em-analise')} className={LINK_DE_TEXTO}>
                Editar<span className="sr-only"> {titulo}</span>
              </Link>
            )}
            {podeEncerrar && (
              <Link href={irPara('fora')} className={LINK_DE_TEXTO}>
                Encerrar<span className="sr-only"> {titulo}</span>
              </Link>
            )}
          </p>
        )}
      </div>
    </article>
  );
}
