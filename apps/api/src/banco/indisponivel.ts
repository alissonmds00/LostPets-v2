// Separa "o banco não atendeu" (503) de uma consulta errada (500).

/** SQLSTATE: conexão (08), falta de recurso (53), consulta cancelada e desligamento (57). */
const SQLSTATE = /^(08|53|57)[0-9A-Z]{3}$/;

const FALHAS_DE_REDE = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EPIPE',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'EAI_AGAIN',
]);

/** O `pg` não dá código a estas falhas. */
const MENSAGENS_DO_PG = 
  /^(Query read timeout|Connection terminated|timeout exceeded when trying to connect|Client has encountered a connection error)/;

/** O Drizzle embrulha o erro do `pg` em `cause`. */
export function bancoIndisponivel(erro: unknown): boolean {
  for (let atual = erro; atual instanceof Error; atual = atual.cause) {
    const { code } = atual as Error & { code?: unknown };
    if (typeof code === 'string' && (SQLSTATE.test(code) || FALHAS_DE_REDE.has(code))) return true;
    if (MENSAGENS_DO_PG.test(atual.message)) return true;
  }
  return false;
}
