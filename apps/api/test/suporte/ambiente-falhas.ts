// Operações do harness que simulam banco lento ou fora do ar (CA-13, CA-14, CA-19).
// O ticket de saúde e limite de tempo as implementa.
import type { Ambiente, ContextoDoAmbiente } from './ambiente.js';

type OperacoesDeFalha = Pick<
  Ambiente,
  'derrubarBanco' | 'restaurarBanco' | 'bloquearLeituraDeAnuncios' | 'contarConsultasEmAndamento'
>;

function pendente(): never {
  throw new Error('TODO(ticket de saúde): ainda não implementado');
}

export function operacoesDeFalha(_contexto: ContextoDoAmbiente): OperacoesDeFalha {
  return {
    derrubarBanco: async () => pendente(),
    restaurarBanco: async () => pendente(),
    bloquearLeituraDeAnuncios: async () => pendente(),
    contarConsultasEmAndamento: async () => pendente(),
  };
}
