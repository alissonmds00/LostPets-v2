'use client';

import type { PaginaDaFila } from '@lost-pets/contracts';
import { useState } from 'react';
import { useVerMais, VerMais } from '@/anuncios/componentes/ver-mais';
import { buscarParteDaFila } from '../acoes';
import { urlDaModeracao } from '../rotas';
import { ItemDaFilaDoAdministrador } from './item-da-fila';

/** `agora` é o instante do servidor, para o texto servido e o do navegador saírem iguais. */
export function Fila({ parteInicial, agora }: { parteInicial: PaginaDaFila; agora: Date }) {
  const { itens, cursor, lista, ...parte } = useVerMais({
    parteInicial,
    pedir: buscarParteDaFila,
    // O item novo vem fechado: o botão "Analisar" dele recebe o foco.
    focar: (ul, _, posicao) => ul.children[posicao]?.querySelector('button')?.focus({ preventScroll: true }),
  });
  const [escolhido, setEscolhido] = useState<string>();
  // O que espera há mais tempo já vem aberto.
  const aberto = itens.find(({ id }) => id === escolhido) ?? itens[0];
  return (
    <>
      <ul ref={lista} className={`mt-6 lg:mt-10 ${aberto === itens[0] ? '' : 'border-t-2 border-tinta'}`}>
        {itens.map((item) => (
          <li key={item.id}>
            <ItemDaFilaDoAdministrador
              item={item}
              agora={agora}
              aberto={item === aberto}
              onAbrir={() => setEscolhido(item.id)}
            />
          </li>
        ))}
      </ul>
      <VerMais
        {...parte}
        href={cursor && urlDaModeracao(cursor)}
        tituloDaFalha="Não foi possível carregar mais anúncios agora"
        classe="mt-10"
        classeDoBotao="sm:w-auto sm:min-w-52"
      />
    </>
  );
}
