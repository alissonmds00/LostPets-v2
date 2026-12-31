import type { ItemDePedido, Tipo } from '@lost-pets/contracts';
import { tempoDecorridoComData } from '@/anuncios/tempo-decorrido';

interface Props {
  tipo: Tipo;
  pedidos: ItemDePedido[];
  /** O instante do servidor, para o texto servido e o do navegador saírem iguais. */
  agora: Date;
}

/** Nome e data, do mais recente para o mais antigo (CA-91). */
export function ListaDePedidos({ tipo, pedidos, agora }: Props) {
  return (
    <>
      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="text-titulo-cartao font-bold">Pedidos</h2>
        <p className="text-legenda">Mais recentes primeiro</p>
      </div>
      <ul className="mt-3 border-t-2 border-tinta">
        {pedidos.map((pedido, posicao) => (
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
    </>
  );
}
