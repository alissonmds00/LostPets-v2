// Operações do harness ligadas ao seed (CA-15). O ticket do seed as implementa.
import type { Ambiente, ContextoDoAmbiente } from './ambiente.js';

type OperacoesDoSeed = Pick<Ambiente, 'executarSeed' | 'contarGravados' | 'listarGravados'>;

function pendente(): never {
  throw new Error('TODO(ticket do seed): ainda não implementado');
}

export function operacoesDoSeed(_contexto: ContextoDoAmbiente): OperacoesDoSeed {
  return {
    executarSeed: async () => pendente(),
    contarGravados: async () => pendente(),
    listarGravados: async () => pendente(),
  };
}
