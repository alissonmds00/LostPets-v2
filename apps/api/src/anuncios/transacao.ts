import { ServiceUnavailableException } from '@nestjs/common';
import type { Banco } from '../banco/banco.module.js';
import { SemConfirmacao } from '../erros/recusa.js';

/**
 * Soma as consultas de antes da transação e ela mesma. Depois dele nenhuma consulta começa, nem o `commit`. Cada uma tem
 * o próprio limite, mas várias lentas em sequência somariam mais que os 30 s de uma resposta (CA-45).
 */
const PRAZO_DO_BANCO_MS = 6_000;

export type Transacao = Parameters<Parameters<Banco['transaction']>[0]>[0];

/**
 * Grava dentro do prazo do banco, menos o que o pedido já gastou nele. `gravar` chama `conferirPrazo` entre uma consulta
 * e outra. Se falhar com o `commit` já pedido, lança `SemConfirmacao`, porque o que foi pedido pode ter sido gravado;
 * antes disso, lança a falha original, e é certo que nada foi.
 */
export async function emTransacao<T>(
  banco: Banco,
  gastoMs: number,
  gravar: (transacao: Transacao, conferirPrazo: () => void) => Promise<T>,
): Promise<T> {
  const fim = performance.now() + PRAZO_DO_BANCO_MS - gastoMs;
  const conferirPrazo = () => {
    if (performance.now() > fim) throw new ServiceUnavailableException();
  };
  let confirmando = false;
  let falha: unknown;
  try {
    return await banco.transaction(async (transacao) => {
      try {
        conferirPrazo();
        const resultado = await gravar(transacao, conferirPrazo);
        conferirPrazo();
        confirmando = true;
        return resultado;
      } catch (erro) {
        falha = erro;
        throw erro;
      }
    });
  } catch (erro) {
    if (confirmando) throw new SemConfirmacao(erro);
    // Com a conexão perdida, o `rollback` também falha, e o Drizzle lança o erro dele no lugar do original.
    throw falha ?? erro;
  }
}
