import 'server-only';

/** O `FOTO_TAMANHO_MAXIMO_EM_BYTES`, o mesmo da API (RNF-13). Lido a cada pedido, como o endereço dela. */
export function tamanhoMaximoDaFoto(): number {
  const bytes = Number(process.env.FOTO_TAMANHO_MAXIMO_EM_BYTES);
  if (!(bytes > 0)) throw new Error('Variável de ambiente ausente ou inválida: FOTO_TAMANHO_MAXIMO_EM_BYTES (ver .env.example)');
  return bytes;
}
