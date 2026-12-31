import type { ItemDosProprios } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Seta } from '@/anuncios/componentes/seta';
import { ROTULO_DO_ESTADO, cidadeComUf } from '@/anuncios/rotulos';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { CartazPequeno } from '@/publicacao/componentes/cartaz-pequeno';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { AlertaDeGolpe } from './alerta-de-golpe';
import type { Pedido } from './dados';
import { ListaDePedidos } from './lista-de-pedidos';
import { irPara } from './rotas';
import { ALERTA_A_QUEM_ANUNCIA } from './textos';

interface Props {
  anuncio: ItemDosProprios;
  pedidos: Pedido[];
  inicio?: 'carregando' | 'falha';
}

/** Uma página por anúncio, em qualquer estado dele, só para o anunciante (CA-91). */
export function QuemPediu({ anuncio, pedidos, inicio }: Props) {
  const { tipo } = anuncio;
  return (
    <>
      <div className="margem-pagina">
        <Link href={irPara('meus-anuncios')} className={LINK_DE_TEXTO}>
          <Seta paraTras /> Meus anúncios
        </Link>
      </div>
      {/* A folga do alto já vem do link de volta. */}
      <div className="lg:-mt-8">
        <PaginaEmDuasPartes titulo="Quem pediu o contato" introducao={<QualAnuncio anuncio={anuncio} />}>
          {pedidos.length === 0 ? (
            <SemPedidos ativo={anuncio.estado === 'ativo'} />
          ) : (
            <div className="max-w-texto">
              <AlertaDeGolpe {...ALERTA_A_QUEM_ANUNCIA[tipo]} />
              <p className="mt-5 text-pretty">
                Quem está na lista viu o nome e o WhatsApp do anúncio. Estar aqui não garante que a pessoa diz a
                verdade. Só você vê esta página.
              </p>
              <ListaDePedidos tipo={tipo} pedidos={pedidos} inicio={inicio} />
            </div>
          )}
        </PaginaEmDuasPartes>
      </div>
    </>
  );
}

function QualAnuncio({ anuncio }: { anuncio: ItemDosProprios }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
      <CartazPequeno tipo={anuncio.tipo} foto={anuncio.fotoPrincipal} />
      <div className="min-w-0">
        <p className="leading-snug font-bold wrap-anywhere">{anuncio.titulo}</p>
        <p className="mt-1 text-legenda wrap-break-word text-tinta-suave">{cidadeComUf(anuncio)}</p>
        <p className="mt-2 font-bold">
          <span className="sr-only">Estado: </span>
          {ROTULO_DO_ESTADO[anuncio.estado]}
        </p>
      </div>
    </div>
  );
}

function SemPedidos({ ativo }: { ativo: boolean }) {
  return (
    <div className="max-w-texto border-t-2 border-tinta pt-5">
      <h2 className="text-titulo-cartao font-bold">Ninguém pediu o contato {ativo ? 'ainda' : 'deste anúncio'}</h2>
      <p className="mt-2 text-pretty">
        {ativo
          ? 'Quando alguém pedir, o primeiro nome e a data aparecem aqui. Compartilhe o anúncio para mais gente ver.'
          : 'Ele não está no ar, e o contato só pode ser pedido enquanto o anúncio está Ativo.'}
      </p>
      {ativo && (
        <Link href={irPara('seu-zero')} className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}>
          Abrir o anúncio
        </Link>
      )}
    </div>
  );
}
