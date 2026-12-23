import { z } from 'zod';

export const tipoSchema = z.enum(['perdido', 'encontrado', 'doacao']);
export const especieSchema = z.enum(['cachorro', 'gato', 'outro']);
export const sexoSchema = z.enum(['macho', 'femea']);
export const porteSchema = z.enum(['pequeno', 'medio', 'grande']);

export type Tipo = z.infer<typeof tipoSchema>;
export type Especie = z.infer<typeof especieSchema>;
export type Sexo = z.infer<typeof sexoSchema>;
export type Porte = z.infer<typeof porteSchema>;
