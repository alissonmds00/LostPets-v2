'use client';

import type { PaginaDePedidos, Tipo } from '@lost-pets/contracts';
import { useVerMais, VerMais } from '@/anuncios/componentes/ver-mais';
import { tempoDecorridoComData } from '@/anuncios/tempo-decorrido';
import { buscarParteDePedidos } from '../acoes-de-quem-pediu';
import { urlDeMaisPedidos } from '../rotas';

interface Props {
  id: string;
  tipo: Tipo;
  parteInicial: PaginaDePedidos;
  /** O instante do servidor, para o texto servido e o do navegador saírem iguais. */
  agora: Date;
}

/** Nome e data, do mais recente para o mais antigo, uma parte por vez (CA-91). */
export function ListaDePedidos({ id, tipo, parteInicial, agora }: Props) {
  const { itens, cursor, lista, ...estado } = useVerMais({
    parteInicial,
    pedir: (proximo) => buscarParteDePedidos(id, proximo),
    palavra: 'pedido',
    focar: (ul, _, posicao) => (ul.children[posicao] as HTMLElement | undefined)?.focus({ preventScroll: true }),
  });
  return (
    <>
      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="text-titulo-cartao font-bold">Pedidos</h2>
        <p className="text-legenda">Mais recentes primeiro</p>
      </div>
      <ul ref={lista} className="mt-3 border-t-2 border-tinta">
        {itens.map((pedido, posicao) => (
          <li
            key={`${posicao} ${pedido.pedidoEm}`}
            tabIndex={-1}
            className="flex flex-wrap justify-between gap-x-6 border-b border-linha py-2.5"
          >
            {'primeiroNome' in pedido ? (
              <span className="min-w-0 font-bold wrap-anywhere">{pedido.primeiroNome}</span>
            ) : (
              <span>Conta excluída</span>
            )}
            <span className="text-tinta-suave">{tempoDecorridoComData({ tipo, publicadoEm: pedido.pedidoEm }, agora)}</span>
          </li>
        ))}
      </ul>
      <VerMais
        {...estado}
        href={cursor && urlDeMaisPedidos(id, cursor)}
        tituloDaFalha="Não foi possível carregar os outros pedidos agora"
        classe="mt-8"
        classeDoBotao="sm:w-auto sm:min-w-52"
      />
    </>
  );
}
