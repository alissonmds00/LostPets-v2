/**
 * O que um log pode dizer de um erro: só o código ou o nome. A mensagem fica de fora, porque a do banco repete a
 * consulta e os valores dela (CA-35). O erro vem embrulhado: o código está na causa mais funda.
 */
export function causaDe(erro: unknown): string {
  let origem = erro;
  while (origem instanceof Error && origem.cause) origem = origem.cause;
  const { name, code } = (origem ?? {}) as { name?: string; code?: unknown };
  // O `code` do `TimeoutError`, por exemplo, é um número que não diz nada.
  return (typeof code === 'string' && code) || name || 'desconhecida';
}
