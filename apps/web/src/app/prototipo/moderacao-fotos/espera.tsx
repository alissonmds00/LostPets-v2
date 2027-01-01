'use client';

import type { ItemDosProprios } from '@lost-pets/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { cidadeComUf } from '@/anuncios/rotulos';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { AnuncioPublicado } from '@/publicacao/componentes/anuncio-publicado';
import { CartazPequeno } from '@/publicacao/componentes/cartaz-pequeno';
import { irPara } from './rotas';

type Situacao = 'conferindo' | 'demorou' | 'falhou';

const TITULO: Record<Situacao, string> = {
  conferindo: 'Estamos conferindo as fotos',
  demorou: 'A conferência ainda não terminou',
  falhou: 'Não conseguimos acompanhar a conferência',
};

interface Props {
  anuncio: ItemDosProprios;
  situacao: Situacao;
  /** Chegou por uma edição com foto nova, e o anúncio saiu do ar. */
  edicao?: boolean;
  /** Só no protótipo: em 5 segundos, o anúncio entra no ar e abre. */
  aoVivo?: boolean;
}

/** Depois de publicar ou de editar com foto nova (CA-106). O texto é o mesmo para qualquer foto (CA-107). */
export function Espera({ anuncio, situacao, edicao, aoVivo }: Props) {
  const router = useRouter();
  const conferindo = situacao === 'conferindo';
  useEffect(() => {
    if (!aoVivo) return;
    const relogio = setTimeout(() => router.replace(irPara('espera-pronta')), 5000);
    return () => clearTimeout(relogio);
  }, [aoVivo, router]);

  const texto: Record<Situacao, ReactNode> = {
    conferindo: (
      <>
        <p>
          {edicao
            ? 'As alterações foram salvas. Como há foto nova, o anúncio fica fora do ar até a conferência terminar.'
            : 'Toda foto nova é conferida antes de aparecer para os outros.'}
        </p>
        <p>Em geral leva menos de 1 minuto. Quando o anúncio entrar no ar, ele abre aqui sozinho.</p>
      </>
    ),
    demorou: <p>Ela está levando mais tempo que o normal. O anúncio está guardado e só aparece para os outros depois dela.</p>,
    falhou: <p>Pode ser a sua conexão ou uma falha nossa. O anúncio está guardado, e a conferência continua sem esta tela.</p>,
  };

  return (
    <PaginaEmDuasPartes titulo={TITULO[situacao]} introducao={texto[situacao]}>
      {/* A região fica na tela o tempo todo: o leitor de tela diz cada mudança. */}
      <p role="status" className="sr-only">
        {TITULO[situacao]}
      </p>
      <div className="max-w-texto border-t-2 border-tinta pt-5">
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
          <CartazPequeno tipo={anuncio.tipo} foto={anuncio.fotoPrincipal} />
          <div className="min-w-0">
            <p className="leading-snug font-bold wrap-anywhere">{anuncio.titulo}</p>
            <p className="mt-1 text-legenda wrap-break-word text-tinta-suave">{cidadeComUf(anuncio)}</p>
          </div>
        </div>
        <div aria-hidden className={`mt-5 h-1 ${conferindo ? 'trilho-andamento bg-linha' : 'bg-linha'}`} />
        <p className="mt-5 text-pretty">
          <strong className="font-bold">Você pode sair desta tela.</strong> Acompanhe o anúncio em Meus anúncios.
        </p>
        <Link
          href={irPara('meus-anuncios')}
          className={`${botao[conferindo ? 'secundario' : 'principal']} mt-4 w-full sm:w-auto sm:min-w-52`}
        >
          Ver meus anúncios
        </Link>
      </div>
    </PaginaEmDuasPartes>
  );
}

/** A confirmação que já existe (CA-53), agora quando o anúncio entra no ar. */
export function Publicado() {
  return <AnuncioPublicado link="https://lostpets.example/anuncios/p1" compartilhar={async () => 'copiado'} />;
}
