import { z } from 'zod';

/** A versão dos termos é a data dela (`AAAA-MM-DD`). Trocá-la pede um novo aceite a todas as contas (CA-24). */
export const VERSAO_ATUAL_DOS_TERMOS = '2026-12-23';

/** A versão que a pessoa leu: se deixou de ser a atual, a API recusa com `versao_desatualizada`. */
export const aceiteDosTermosSchema = z.object({ versao: z.iso.date() });
