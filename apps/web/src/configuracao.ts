const VALIDA: Record<string, (valor: string | undefined) => boolean> = {
  API_URL: (valor) => !!valor && URL.canParse(valor) && ['http:', 'https:'].includes(new URL(valor).protocol),
  // Ausente é desligada.
  DEMONSTRACAO: (valor) => valor === undefined || valor === 'true' || valor === 'false',
};

/** A mensagem cita só os nomes das variáveis: o valor pode ser um segredo. */
export function conferirConfiguracaoOuEncerrar() {
  const problemas = Object.entries(VALIDA)
    .filter(([nome, valida]) => !valida(process.env[nome]))
    .map(([nome]) => `  ${nome}: ${process.env[nome] ? 'inválida' : 'ausente'}`);
  if (problemas.length === 0) return;
  console.error(
    ['Configuração inválida. Confira as variáveis de ambiente (ver .env.example):', ...problemas].join('\n'),
  );
  process.exit(1);
}
