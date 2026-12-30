/** `00000-000`, com só os dígitos do que foi digitado. Fora de `regras.ts`, que leva o Zod para o navegador. */
export function mascararCep(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}
