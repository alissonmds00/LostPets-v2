/**
 * Faixa de demonstração (CA-12). Lida do ambiente a cada página montada no servidor,
 * e nunca no build: a mesma imagem do web serve ligada ou desligada.
 */
export function demonstracaoLigada(): boolean {
  return process.env.DEMONSTRACAO === 'true';
}
