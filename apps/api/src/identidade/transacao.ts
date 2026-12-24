import { AsyncLocalStorage } from 'node:async_hooks';
import type { Banco } from '../banco/banco.module.js';

type Transacao = Parameters<Parameters<Banco['transaction']>[0]>[0];

/**
 * O Better Auth abre a transação que cria a conta e não a entrega aos ganchos. Com o banco devolvido aqui no lugar do
 * original, `atual` dá a transação em curso ou, fora de uma, o próprio banco.
 */
export function acompanharTransacao(original: Banco): { banco: Banco; atual: () => Banco | Transacao } {
  const emCurso = new AsyncLocalStorage<Transacao>();
  const transaction: Banco['transaction'] = (acao, opcoes) =>
    original.transaction((transacao) => emCurso.run(transacao, () => acao(transacao)), opcoes);
  const banco: Banco = Object.create(original, { transaction: { value: transaction } });
  return { banco, atual: () => emCurso.getStore() ?? original };
}
