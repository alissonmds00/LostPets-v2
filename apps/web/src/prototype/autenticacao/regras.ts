// Contagem por caractere visível ao banco, e não por unidade UTF-16.
const tamanho = (texto: string) => [...texto].length;
const caracteres = (n: number) => (n === 1 ? '1 caractere' : `${n} caracteres`);

/** Devolve o texto do erro, ou `undefined` se o nome serve (CA-29). */
export function erroDoNome(nome: string): string | undefined {
  const n = tamanho(nome.trim());
  if (n === 0) return 'Escreva o seu nome.';
  if (n < 2) return `O nome tem ${caracteres(n)}. Use pelo menos 2.`;
  if (n > 60) return `O nome tem ${caracteres(n)}. Use no máximo 60.`;
}

/** Só o tamanho importa (CA-26). */
export function erroDaSenhaNova(senha: string): string | undefined {
  const n = tamanho(senha);
  if (n === 0) return 'Escreva a senha nova.';
  if (n < 12) return `A senha tem ${caracteres(n)}. Use pelo menos 12.`;
  if (n > 128) return `A senha tem ${caracteres(n)}. Use no máximo 128.`;
}

export function erroDoEmail(email: string): string | undefined {
  const texto = email.trim();
  if (!texto) return 'Escreva o seu e-mail.';
  if (!/^\S+@\S+\.\S+$/.test(texto)) return 'Confira o e-mail. Ele deve ser como nome@exemplo.com.';
}

export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0]!;

export function dataPorExtenso(dia: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(dia));
}
