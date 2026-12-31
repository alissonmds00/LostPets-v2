import type { PaginaDePedidos } from '@lost-pets/contracts';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { AnuncioAEncerrar } from '@/anuncios/api-proprio';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { Seta } from '@/anuncios/componentes/seta';
import { TITULO_DO_ENDERECO_INVALIDO } from '@/anuncios/componentes/tela-lista';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { ROTULO_DO_ESTADO, cidadeComUf } from '@/anuncios/rotulos';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { CartazPequeno } from '@/publicacao/componentes/cartaz-pequeno';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { MEUS_ANUNCIOS } from '@/publicacao/rotas';
import { urlDeQuemPediu } from '../rotas';
import { ALERTA_A_QUEM_ANUNCIA } from '../textos-do-anunciante';
import { AlertaDeGolpe } from './alerta-de-golpe';
import { ListaDePedidos } from './lista-de-pedidos';

/** Uma página por anúncio, em qualquer estado dele, só para o anunciante (CA-91). */
export function TelaQuemPediu({ anuncio, pagina }: { anuncio: AnuncioAEncerrar; pagina: PaginaDePedidos }) {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Link href={MEUS_ANUNCIOS} className={LINK_DE_TEXTO}>
          <Seta paraTras /> Meus anúncios
        </Link>
      </div>
      {/* A folga do alto já vem do link de volta. */}
      <div className="lg:-mt-8">
        <PaginaEmDuasPartes titulo="Quem pediu o contato" introducao={<QualAnuncio anuncio={anuncio} />}>
          {pagina.itens.length === 0 ? (
            <SemPedidos id={anuncio.id} ativo={anuncio.estado === 'ativo'} />
          ) : (
            <div className="max-w-texto">
              <AlertaDeGolpe {...ALERTA_A_QUEM_ANUNCIA[anuncio.tipo]} />
              <p className="mt-5 text-pretty">
                Quem está na lista viu o nome e o WhatsApp do anúncio. Estar aqui não garante que a pessoa diz a
                verdade. Só você vê esta página.
              </p>
              {/* A chave recomeça a lista quando o endereço muda de parte sem recarregar a página. */}
              <ListaDePedidos
                key={pagina.itens[0]?.pedidoEm}
                id={anuncio.id}
                tipo={anuncio.tipo}
                parteInicial={pagina}
                agora={new Date()}
              />
            </div>
          )}
        </PaginaEmDuasPartes>
      </div>
    </Moldura>
  );
}

function QualAnuncio({ anuncio }: { anuncio: AnuncioAEncerrar }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
      <CartazPequeno tipo={anuncio.tipo} foto={anuncio.fotos[0]!.url} />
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

function SemPedidos({ id, ativo }: { id: string; ativo: boolean }) {
  return (
    <div className="max-w-texto border-t-2 border-tinta pt-5">
      <h2 className="text-titulo-cartao font-bold">Ninguém pediu o contato {ativo ? 'ainda' : 'deste anúncio'}</h2>
      <p className="mt-2 text-pretty">
        {ativo
          ? 'Quando alguém pedir, o primeiro nome e a data aparecem aqui. Compartilhe o anúncio para mais gente ver.'
          : 'Ele não está no ar, e o contato só pode ser pedido enquanto o anúncio está Ativo.'}
      </p>
      {ativo && (
        <Link href={urlDoAnuncio(id)} className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}>
          Abrir o anúncio
        </Link>
      )}
    </div>
  );
}

export function QuemPediuDeOutraConta() {
  return (
    <SemLista
      titulo="Este anúncio é de outra conta"
      texto="Só quem publicou vê quem pediu o contato. Se ele é seu, entre com a conta que você usou para publicar."
      acao={
        <Link href={MEUS_ANUNCIOS} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
          Ver meus anúncios
        </Link>
      }
    />
  );
}

/** Cursor que a API não entende: sem lista, só a saída para o começo dela. */
export function EnderecoDosPedidosInvalido({ id }: { id: string }) {
  return (
    <SemLista
      titulo={TITULO_DO_ENDERECO_INVALIDO}
      texto="O link pode ter sido copiado pela metade ou alterado. Veja os pedidos desde o mais recente."
      acao={
        <Link href={urlDeQuemPediu(id)} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
          Ver quem pediu o contato
        </Link>
      }
    />
  );
}

export function QuemPediuNaoCarregou({ id }: { id: string }) {
  return (
    <SemLista
      titulo="Não foi possível carregar os pedidos agora"
      texto="Pode ser a sua conexão ou uma falha nossa. Os pedidos continuam guardados. Espere alguns segundos e tente de novo."
      acao={<TentarDeNovo href={urlDeQuemPediu(id)} />}
    />
  );
}

function SemLista(recado: { titulo: string; texto: string; acao: ReactNode }) {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado {...recado} />
      </div>
    </Moldura>
  );
}
