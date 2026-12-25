'use client';

import { useRouter } from 'next/navigation';
import { CartaoAnuncio } from '@/anuncios/componentes/cartao-anuncio';
import { MARINA, anunciosDaLista } from '../dados';
import { urlDoAnuncio, type EstadoDaLista } from '../rotas';
import { Moldura } from './moldura';

/** A lista já aprovada, sem o filtro, para ver o cabeçalho sobre os cartazes. */
export function TelaLista({ estado, agora }: { estado: EstadoDaLista; agora: Date }) {
  const router = useRouter();
  return (
    <Moldura conta={estado === 'usuario' ? MARINA : undefined}>
      <div className="margem-pagina pt-3 pb-5 lg:pt-8 lg:pb-10">
        <h1 className="letra-cartaz max-w-[28ch] text-titulo lg:text-titulo-grande">
          Pets perdidos, encontrados e para doação
        </h1>
      </div>
      <ul
        // Os cartazes são os reais e levariam à página real: aqui, todos abrem o anúncio de exemplo.
        onClickCapture={(evento) => {
          evento.preventDefault();
          evento.stopPropagation();
          router.push(urlDoAnuncio(estado === 'usuario' ? 'outro-usuario' : 'visitante'));
        }}
        className="mx-auto grid max-w-pagina gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 md:px-10 lg:grid-cols-3"
      >
        {anunciosDaLista(agora).map((anuncio) => (
          <li key={anuncio.id}>
            <CartaoAnuncio anuncio={{ ...anuncio, fotoPrincipal: anuncio.fotos[0]! }} agora={agora} prioridade />
          </li>
        ))}
      </ul>
    </Moldura>
  );
}
