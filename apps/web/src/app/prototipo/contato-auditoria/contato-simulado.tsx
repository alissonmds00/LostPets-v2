'use client';

// Descartável: responde pela API depois de uma espera.
import type { Tipo } from '@lost-pets/contracts';
import { BlocoDoContato, type Copia, type RespostaDoPedido, type SituacaoDoContato } from './bloco-do-contato';
import { irPara } from './rotas';

interface Props {
  tipo: Tipo;
  jaPediu?: boolean;
  resposta: RespostaDoPedido;
  inicio?: SituacaoDoContato;
  copiaInicial?: Copia;
}

async function copiar(numero: string): Promise<Copia> {
  try {
    await navigator.clipboard.writeText(numero);
    return 'copiado';
  } catch {
    return 'falhou';
  }
}

export function ContatoSimulado({ resposta, copiaInicial, ...props }: Props) {
  return (
    <BlocoDoContato
      {...props}
      copiaInicial={copiaInicial}
      pedir={() => new Promise((responder) => setTimeout(() => responder(resposta), 900))}
      copiar={copiaInicial === 'falhou' ? async () => 'falhou' : copiar}
      conversaCom={() => irPara('mensagem', { tipo: props.tipo })}
      hrefDaLista={irPara('fora')}
    />
  );
}
