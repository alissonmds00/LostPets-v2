/** Roda quando o servidor sobe, e nunca no build: configuração inválida impede a subida (RNF-06). */
export async function register() {
  // `process.exit` só existe no Node, e o Next compila este arquivo também para o Edge.
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { conferirConfiguracaoOuEncerrar } = await import('./configuracao');
    conferirConfiguracaoOuEncerrar();
  }
}
