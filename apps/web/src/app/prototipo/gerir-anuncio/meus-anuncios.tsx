'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { ROTULO_DO_DESFECHO, type MeuAnuncio } from './dados';
import { ItemDoAnunciante } from './item-do-anunciante';
import { irPara } from './rotas';

const POR_PARTE = 20;

interface Props {
  anuncios: MeuAnuncio[];
  /** Só nesta visita, logo depois de encerrar (CA-84). */
  recemEncerrado?: MeuAnuncio;
  /** Para as capturas: "Ver mais" que não termina ou que acabou de falhar. */
  inicio?: 'carregando' | 'falha';
}

export function MeusAnuncios({ anuncios, recemEncerrado, inicio }: Props) {
  const [visiveis, setVisiveis] = useState(POR_PARTE);
  const [carregando, setCarregando] = useState(inicio === 'carregando');
  const [falhou, setFalhou] = useState(inicio === 'falha');
  const lista = useRef<HTMLUListElement>(null);

  // O botão sai da tela com a última parte: o foco vai ao primeiro item novo.
  useEffect(() => {
    if (visiveis === POR_PARTE) return;
    const novo = lista.current?.children[visiveis - POR_PARTE]?.querySelector<HTMLElement>('h2 a, h2');
    novo?.focus({ preventScroll: true });
  }, [visiveis]);

  function verMais() {
    setFalhou(false);
    setCarregando(true);
    setTimeout(() => {
      setCarregando(false);
      setVisiveis((antes) => antes + POR_PARTE);
    }, 900);
  }

  return (
    <div className="margem-pagina pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Meus anúncios</h1>
      {recemEncerrado?.desfecho && (
        <div className="mt-5 max-w-texto lg:mt-8">
          <Comunicado tipo="confirmacao" titulo="Anúncio encerrado" focar>
            <p className="wrap-anywhere">
              “{recemEncerrado.titulo}” está fora do ar. O desfecho gravado é {ROTULO_DO_DESFECHO[recemEncerrado.desfecho]}.
            </p>
          </Comunicado>
        </div>
      )}
      <ul ref={lista} className="mt-6 border-t-2 border-tinta lg:mt-10">
        {anuncios.slice(0, visiveis).map((anuncio) => (
          <li key={anuncio.id}>
            <ItemDoAnunciante anuncio={anuncio} />
          </li>
        ))}
      </ul>
      {anuncios.length > visiveis && (
        <div className="mt-10 flex flex-col items-center gap-5">
          {falhou && (
            <p role="alert" className="max-w-texto text-center text-balance">
              <strong className="block font-bold">Não foi possível carregar os seus anúncios agora.</strong>
              Os que já estão na tela continuam aqui.
            </p>
          )}
          <BotaoDeAcao onClick={verMais} andamento={carregando && 'Carregando…'}>
            {falhou ? 'Tentar de novo' : 'Ver mais'}
          </BotaoDeAcao>
        </div>
      )}
    </div>
  );
}

/** O título da página é a própria frase (CA-77): dois títulos seguidos diriam a mesma coisa. */
export function SemAnuncios() {
  return (
    <div className="margem-pagina">
      <Recado
        titulo="Você ainda não publicou nenhum anúncio"
        texto="Perdeu ou encontrou um pet, ou tem um para doar? Depois de publicar, você acompanha, edita e encerra o anúncio por aqui."
        acao={
          <Link href={irPara('publicar')} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
            Publicar anúncio
          </Link>
        }
      />
    </div>
  );
}
