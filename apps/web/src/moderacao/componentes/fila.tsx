'use client';

import type { ItemDaFila } from '@lost-pets/contracts';
import { useState } from 'react';
import { ItemDaFilaDoAdministrador } from './item-da-fila';

/** `agora` é o instante do servidor, para o texto servido e o do navegador saírem iguais. */
export function Fila({ itens, agora }: { itens: ItemDaFila[]; agora: Date }) {
  const [escolhido, setEscolhido] = useState<string>();
  // O que espera há mais tempo já vem aberto.
  const aberto = itens.find(({ id }) => id === escolhido) ?? itens[0];
  return (
    <ul className={`mt-6 lg:mt-10 ${aberto === itens[0] ? '' : 'border-t-2 border-tinta'}`}>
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
  );
}
