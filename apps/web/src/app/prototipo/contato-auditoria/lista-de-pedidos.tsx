'use client';

import type { Tipo } from '@lost-pets/contracts';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { VerMais } from '@/anuncios/componentes/ver-mais';
import { tempoDecorridoComData } from '@/anuncios/tempo-decorrido';
import { AGORA, type Pedido } from './dados';
import { irPara } from './rotas';

const POR_PARTE = 20;

interface Props {
  tipo: Tipo;
  pedidos: Pedido[];
  /** Para as capturas: "Ver mais" que não termina ou que acabou de falhar. */
  inicio?: 'carregando' | 'falha';
}

/** Nome e data, do mais recente para o mais antigo, 20 por vez (CA-91). */
export function ListaDePedidos({ tipo, pedidos, inicio }: Props) {
  const [visiveis, setVisiveis] = useState(POR_PARTE);
  const [carregando, setCarregando] = useState(inicio === 'carregando');
  const [falhou, setFalhou] = useState(inicio === 'falha');
  const lista = useRef<HTMLUListElement>(null);

  // O botão sai da tela com a última parte: o foco vai ao primeiro item novo.
  useEffect(() => {
    if (visiveis > POR_PARTE) (lista.current?.children[visiveis - POR_PARTE] as HTMLElement | undefined)?.focus({ preventScroll: true });
  }, [visiveis]);

  function verMais(evento: MouseEvent) {
    evento.preventDefault();
    if (carregando) return;
    setFalhou(false);
    setCarregando(true);
    setTimeout(() => {
      setCarregando(false);
      setVisiveis((antes) => antes + POR_PARTE);
    }, 900);
  }

  const novos = Math.min(pedidos.length, visiveis) - (visiveis - POR_PARTE);
  return (
    <>
      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="text-titulo-cartao font-bold">Pedidos</h2>
        <p className="text-legenda">Mais recentes primeiro</p>
      </div>
      <ul ref={lista} className="mt-3 border-t-2 border-tinta">
        {pedidos.slice(0, visiveis).map((pedido) => (
          <li
            key={pedido.pedidoEm}
            tabIndex={-1}
            className="flex flex-wrap justify-between gap-x-6 border-b border-linha py-2.5"
          >
            {pedido.primeiroNome ? (
              <span className="min-w-0 font-bold wrap-anywhere">{pedido.primeiroNome}</span>
            ) : (
              <span>Conta excluída</span>
            )}
            <span className="text-tinta-suave">{tempoDecorridoComData({ tipo, publicadoEm: pedido.pedidoEm }, AGORA)}</span>
          </li>
        ))}
      </ul>
      <VerMais
        href={pedidos.length > visiveis ? irPara('quem-pediu-ver-mais') : undefined}
        verMais={verMais}
        carregando={carregando}
        falhou={falhou}
        aviso={carregando ? 'Carregando mais pedidos' : visiveis > POR_PARTE ? `Mais ${novos} pedidos na lista` : ''}
        tituloDaFalha="Não foi possível carregar os outros pedidos agora"
        classe="mt-8"
        classeDoBotao="sm:w-auto sm:min-w-52"
      />
    </>
  );
}
