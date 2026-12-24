import { z } from 'zod';

/** O que a pessoa vê da própria conta. Nenhuma leitura pública leva estes dados. */
export const propriaContaSchema = z.object({
  nome: z.string(),
  email: z.string(),
  temSenha: z.boolean(),
  /** Falta aceitar a versão atual dos termos. */
  faltaAceite: z.boolean(),
  /** Já aceitou alguma versão, mesmo que não a atual. */
  jaAceitouAntes: z.boolean(),
  /** A sessão foi aberta com o Google há até 10 minutos. */
  loginRecenteComGoogle: z.boolean(),
});

export type PropriaConta = z.infer<typeof propriaContaSchema>;

/**
 * Nome do cookie de sessão que a API grava no navegador e o web repassa. Com a API em `https`, o nome ganha o
 * prefixo `__Secure-`.
 */
export const COOKIE_DE_SESSAO = 'lost-pets.sessao';
export const COOKIES_DE_SESSAO: readonly string[] = [COOKIE_DE_SESSAO, `__Secure-${COOKIE_DE_SESSAO}`];
