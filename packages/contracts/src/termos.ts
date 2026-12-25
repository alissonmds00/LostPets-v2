import { z } from 'zod';

/** A versão dos termos é a data dela (`AAAA-MM-DD`). Trocá-la pede um novo aceite a todas as contas (CA-24). */
export const VERSAO_ATUAL_DOS_TERMOS = '2026-12-25';

/** A versão que a pessoa leu: se deixou de ser a atual, a API recusa com `versao_desatualizada`. */
export const aceiteDosTermosSchema = z.object({ versao: z.iso.date() });

/** O que a recusa fez: quem nunca aceitou tem a conta apagada; quem já aceitou só sai deste aparelho (CA-25). */
export const recusaDosTermosSchema = z.object({ contaApagada: z.boolean() });
export type RecusaDosTermos = z.infer<typeof recusaDosTermosSchema>;
