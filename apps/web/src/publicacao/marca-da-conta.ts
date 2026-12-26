import 'server-only';
import { createHash } from 'node:crypto';

/**
 * Diz de quem é o rascunho guardado no navegador sem pôr lá o e-mail: é um resumo dele, calculado no servidor. Não é
 * segredo: quem já sabe o e-mail e lê o armazenamento da aba consegue conferir que é o mesmo.
 */
export const marcaDaConta = (email: string): string =>
  createHash('sha256').update(`lost-pets:rascunho:${email}`).digest('base64url');
