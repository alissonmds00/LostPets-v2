import { CAMPO_DO_CODIGO_NO_LOG } from '@lost-pets/contracts';

/**
 * Uma linha JSON no log do web (CA-19). Só entram os campos passados: nunca a requisição, a resposta nem
 * o erro inteiros. O log de requisições do Next.js não serve: só existe em desenvolvimento.
 */
export function escreverRegistro(codigo: string | null, campos: Record<string, string>) {
  console.log(JSON.stringify({ [CAMPO_DO_CODIGO_NO_LOG]: codigo, ...campos }));
}
