'use client';

import type { Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { FUNDO_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { FalhaAoCarregar } from '@/anuncios/componentes/falha-ao-carregar';
import { FotoAnuncio } from '@/anuncios/componentes/foto-anuncio';
import { Recado } from '@/anuncios/componentes/recado';
import { ROTULO_DO_TIPO, descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { BarraDeLinks } from './barra-de-links';
import { AGORA, RAIO_INICIAL, RAIOS, listar, type Busca, type Inicio, type ItemComDistancia, type Raio } from './dados';
import { LinhaDaDistancia } from './distancia';
import { LocalDaBusca } from './local-da-busca';

const TIPOS: (Tipo | undefined)[] = [undefined, ...(Object.keys(ROTULO_DO_TIPO) as Tipo[])];

const SEM_FILTRO: Busca = {};

const ATRASO_EM_MS = 900;

/** Na página real, tipo e raio vão na URL; o ponto de partida, nunca (CA-70). */
function endereco({ tipo, raio }: Busca): string {
  const partes = [tipo && `tipo=${tipo}`, raio && `raio=${raio}`].filter(Boolean);
  return `/${partes.length ? `?${partes.join('&')}` : ''}`;
}

const lugar = ({ raio, ponto }: Busca) =>
  raio && ponto ? `a até ${raio} km de ${ponto.cidadeUf ?? 'você'}` : 'do Brasil todo';

export function Lista({ inicio, fotos }: { inicio: Inicio; fotos: string }) {
  const [busca, setBusca] = useState<Busca>(inicio.busca ?? SEM_FILTRO);
  /** A dos anúncios na tela, que esperam os novos. */
  const [mostrada, setMostrada] = useState<Busca>(inicio.chegandoDe ?? inicio.busca ?? SEM_FILTRO);
  const [falhou, setFalhou] = useState(inicio.falhouALista ?? false);
  const [aviso, setAviso] = useState('');
  const conteudo = useRef<HTMLDivElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendente = busca !== mostrada;
  useEffect(() => () => clearTimeout(espera.current), []);

  function buscar(nova: Busca) {
    setBusca(nova);
    setAviso('');
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      // O botão da lista vazia sai da tela: o foco vai para o resumo do filtro.
      const perdeOFoco = conteudo.current?.contains(document.activeElement);
      setMostrada(nova);
      setFalhou(false);
      setAviso(`${listar(fotos, nova).length ? 'Anúncios' : 'Nenhum anúncio'} ${lugar(nova)}`);
      if (perdeOFoco) document.querySelector<HTMLElement>('[data-foco="resumo"]')?.focus();
    }, ATRASO_EM_MS);
  }

  const itens = listar(fotos, mostrada);
  return (
    <>
      <div className="margem-pagina gap-x-12 pt-3 lg:flex lg:items-end lg:justify-between lg:pt-8">
        <h1 className="letra-cartaz max-w-[28ch] text-titulo lg:text-titulo-grande">Pets perdidos, encontrados e para doação</h1>
        <div className="mt-4 lg:mt-0">
          <BarraDeLinks
            nome="Filtrar por tipo"
            className="grid grid-cols-2 min-[22.5rem]:flex"
            opcoes={TIPOS.map((tipo) => ({
              valor: tipo,
              conteudo: (
                <>
                  {tipo && (
                    <span aria-hidden className={`size-3 shrink-0 outline-fundo group-aria-current:outline-1 ${FUNDO_DO_TIPO[tipo]}`} />
                  )}
                  {tipo ? ROTULO_DO_TIPO[tipo] : 'Todos'}
                </>
              ),
            }))}
            atual={busca.tipo}
            href={(tipo) => endereco({ ...busca, tipo })}
            onEscolher={(tipo) => tipo !== busca.tipo && buscar({ ...busca, tipo })}
          />
        </div>
      </div>
      <LocalDaBusca
        raio={busca.raio}
        ponto={busca.ponto}
        inicio={inicio}
        hrefDoRaio={(raio) => endereco({ ...busca, raio })}
        onRaio={(raio) => raio !== busca.raio && buscar({ ...busca, raio })}
        // Ligar começa em 10 km; com um raio em uso, inclusive o do link, ele fica.
        onPonto={(ponto) => buscar({ ...busca, ponto, raio: busca.raio ?? RAIO_INICIAL })}
        onLimpar={() => buscar({ tipo: busca.tipo })}
      />
      <div aria-hidden className={`h-1 ${pendente ? 'trilho-andamento bg-linha' : ''}`} />
      <p role="status" className="sr-only">
        {pendente ? 'Carregando anúncios' : aviso}
      </p>
      <div
        ref={conteudo}
        aria-busy={pendente}
        className={`transition-opacity duration-150 ease-saida ${pendente ? 'opacity-45' : ''}`}
      >
        {falhou ? (
          <div className="margem-pagina">
            <FalhaAoCarregar nivel="h2" href="?estado=falha-da-lista" />
          </div>
        ) : itens.length ? (
          <Cartazes itens={itens} comPonto={Boolean(mostrada.ponto)} />
        ) : (
          <div className="margem-pagina">
            <RaioVazio busca={mostrada} onBuscar={buscar} />
          </div>
        )}
      </div>
    </>
  );
}

/** O raio nunca aumenta sozinho (CA-72). */
function RaioVazio({ busca, onBuscar }: { busca: Busca; onBuscar: (nova: Busca) => void }) {
  const { tipo, raio } = busca;
  const maior: Raio | undefined = RAIOS.find((r) => raio && r > raio);
  const doTipo = tipo ? ` de ${ROTULO_DO_TIPO[tipo]}` : '';
  const largura = 'w-full sm:w-auto sm:min-w-52';
  return (
    <Recado
      nivel="h2"
      titulo={`Não há anúncios${doTipo} ${lugar(busca)}`}
      texto={
        maior
          ? `Procure mais longe${tipo ? ', troque o tipo' : ''} ou veja os anúncios do Brasil todo.`
          : `Este é o maior raio. No Brasil todo, cada anúncio mostra a que distância está.`
      }
      acao={
        <div className="flex flex-col gap-3 sm:flex-row">
          {maior && (
            <button type="button" onClick={() => onBuscar({ ...busca, raio: maior })} className={`${botao.principal} ${largura}`}>
              Procurar a até {maior} km
            </button>
          )}
          <button
            type="button"
            onClick={() => onBuscar({ ...busca, raio: undefined })}
            className={`${maior ? botao.secundario : botao.principal} ${largura}`}
          >
            Ver o Brasil todo
          </button>
        </div>
      }
    />
  );
}

/** A grade da `lista-de-anuncios` e o `cartao-anuncio`, com uma linha a mais. */
function Cartazes({ itens, comPonto }: { itens: ItemComDistancia[]; comPonto: boolean }) {
  return (
    <ul className="mx-auto grid max-w-pagina grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3">
      {itens.map((anuncio, i) => (
        <li key={anuncio.id}>
          <article className="group relative">
            <div className={`flex items-center justify-between gap-3 px-4 py-2.5 ${FUNDO_DO_TIPO[anuncio.tipo]}`}>
              <p className="letra-cartaz text-faixa uppercase">{ROTULO_DO_TIPO[anuncio.tipo]}</p>
              <p className="shrink-0 text-corpo font-bold">{tempoDecorrido(anuncio, AGORA)}</p>
            </div>
            <FotoAnuncio
              url={anuncio.fotoPrincipal}
              descricao={descricaoDaFoto(anuncio)}
              especie={anuncio.especie}
              prioridade={i < 3}
            />
            <div className="px-4 pt-3 md:px-0">
              <h2 className="text-titulo-cartao font-bold wrap-anywhere">
                <Link
                  href={`?estado=detalhe&anuncio=${anuncio.id}${comPonto ? '' : '&sem-ponto'}`}
                  className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-3 group-hover:underline-offset-4 focus-visible:shadow-none focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-tinta"
                >
                  {anuncio.titulo}
                </Link>
              </h2>
              <p className="mt-1 text-corpo wrap-anywhere text-tinta-suave">
                {anuncio.bairro}, {anuncio.cidade}
              </p>
              {anuncio.distancia && <LinhaDaDistancia distancia={anuncio.distancia} cidade={anuncio.cidade} />}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
