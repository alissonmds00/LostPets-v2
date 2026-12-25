import { z } from 'zod';

export const SENHA_MINIMA = 12;
export const SENHA_MAXIMA = 128;

/** Por caractere, e não por unidade UTF-16: a tela e a API contam igual. */
export const tamanhoDaSenha = (senha: string): number => [...senha].length;

/** Só o tamanho importa: não há outra regra de composição (CA-26). */
export const senhaValida = (senha: string): boolean =>
  tamanhoDaSenha(senha) >= SENHA_MINIMA && tamanhoDaSenha(senha) <= SENHA_MAXIMA;

/** O tamanho fica com a operação, que o recusa com `senha_fora_do_tamanho`. O que vier a mais é descartado (CA-36). */
export const definicaoDaSenhaSchema = z.object({ senhaNova: z.string(), senhaAtual: z.string().optional() });

/** Maiúsculas e espaços nas pontas não mudam o e-mail (CA-26). */
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const emailValido = (email: string): boolean => emailSchema.safeParse(email).success;

/** Só recusa a senha vazia: fora do tamanho, ela é uma senha errada como as outras (CA-27). */
export const entradaComSenhaSchema = z.object({ email: emailSchema, senha: z.string().min(1) });
