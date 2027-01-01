'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import type { AnuncioEmEspera } from '@/anuncios/api-proprio';
import { botao } from '@/anuncios/componentes/botao';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { cidadeComUf } from '@/anuncios/rotulos';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { consultarEstado } from '../acoes-da-espera';
import { esquecerRecemGravado, recemGravado } from '../recem-gravado';
import { MEUS_ANUNCIOS } from '../rotas';
import { CartazPequeno } from './cartaz-pequeno';

const INTERVALO = 3_000;
const PRAZO = 60_000;

type Vista = AnuncioEmEspera['estado'] | 'demorou' | 'falhou';

const conferindo = (editado: boolean) => ({
  titulo: 'Estamos conferindo as fotos',
  texto: (
    <>
      <p>
        {editado
          ? 'As alterações foram salvas. Como há foto nova, o anúncio fica fora do ar até a conferência terminar.'
          : 'Toda foto nova é conferida antes de aparecer para os outros.'}
      </p>
      <p>Em geral leva menos de 1 minuto. Quando o anúncio entrar no ar, ele abre aqui sozinho.</p>
    </>
  ),
});

const PAROU: Partial<Record<Vista, { titulo: string; texto: ReactNode }>> = {
  demorou: {
    titulo: 'A conferência ainda não terminou',
    texto: <p>Ela está levando mais tempo que o normal. O anúncio está guardado e só aparece para os outros depois dela.</p>,
  },
  falhou: {
    titulo: 'Não conseguimos acompanhar a conferência',
    texto: <p>Pode ser a sua conexão ou uma falha nossa. O anúncio está guardado, e a conferência continua sem esta tela.</p>,
  },
};

/** Depois de publicar ou de editar com foto nova (CA-106). O texto é o mesmo para qualquer foto (CA-107). */
export function Espera({ id, anuncio }: { id: string; anuncio: AnuncioEmEspera }) {
  const router = useRouter();
  const [vista, setVista] = useState<Vista>(anuncio.estado);
  // Só na memória: recarregada, a tela mostra o texto de quem publicou, que continua certo.
  const [editado] = useState(() => recemGravado(id) === 'editado');

  useEffect(() => {
    // A confirmação, marcada ao gravar, segue na memória até o detalhe.
    if (vista === 'ativo') return router.replace(urlDoAnuncio(id));
    if (vista !== 'em_analise') {
      // Quem não é levado ao anúncio agora não recebe a confirmação depois.
      esquecerRecemGravado();
      if (!PAROU[vista]) router.replace(MEUS_ANUNCIOS);
      return;
    }
    let saiu = false;
    let proxima: ReturnType<typeof setTimeout>;
    // Uma consulta por vez: a seguinte só é marcada depois da resposta.
    const consultar = async () => {
      const estado = await consultarEstado(id).catch(() => 'falha' as const);
      if (saiu) return;
      if (estado === 'em_analise') proxima = setTimeout(consultar, INTERVALO);
      else setVista(estado === 'falha' ? 'falhou' : estado);
    };
    proxima = setTimeout(consultar, INTERVALO);
    const prazo = setTimeout(() => {
      saiu = true;
      setVista('demorou');
    }, PRAZO);
    return () => {
      saiu = true;
      clearTimeout(proxima);
      clearTimeout(prazo);
    };
  }, [vista, id, router]);

  const parou = PAROU[vista];
  const { titulo, texto } = parou ?? conferindo(editado);
  return (
    <PaginaEmDuasPartes titulo={titulo} introducao={texto}>
      {/* A região fica na tela o tempo todo: o leitor de tela diz cada mudança. */}
      <p role="status" className="sr-only">
        {titulo}
      </p>
      <div className="max-w-texto border-t-2 border-tinta pt-5">
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
          <CartazPequeno tipo={anuncio.tipo} foto={anuncio.fotos[0]?.url} />
          <div className="min-w-0">
            <p className="leading-snug font-bold wrap-anywhere">{anuncio.titulo}</p>
            <p className="mt-1 text-legenda wrap-break-word text-tinta-suave">{cidadeComUf(anuncio)}</p>
          </div>
        </div>
        <div aria-hidden className={`mt-5 h-1 bg-linha ${parou ? '' : 'trilho-andamento'}`} />
        <p className="mt-5 text-pretty">
          <strong className="font-bold">Você pode sair desta tela.</strong> Acompanhe o anúncio em Meus anúncios.
        </p>
        <Link
          href={MEUS_ANUNCIOS}
          onClick={esquecerRecemGravado}
          className={`${botao[parou ? 'principal' : 'secundario']} mt-4 w-full sm:w-auto sm:min-w-52`}
        >
          Ver meus anúncios
        </Link>
      </div>
    </PaginaEmDuasPartes>
  );
}
