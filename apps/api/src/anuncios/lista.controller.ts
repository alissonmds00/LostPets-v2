import { paginaDeAnunciosSchema, parametrosDaListaSchema } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { cursorSchema } from './cursor.js';
import { ListaConsulta } from './lista.consulta.js';

/** Para quem chama, o cursor é opaco; aqui ele vira a posição que carrega. */
const pedidoSchema = parametrosDaListaSchema.extend({ cursor: cursorSchema.optional() });

@Controller('anuncios')
export class ListaController {
  constructor(private readonly consulta: ListaConsulta) {}

  // O esquema também é a lista do que pode sair: campo não declarado é descartado.
  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: paginaDeAnunciosSchema })
  listar(
    @Query({ schema: pedidoSchema, pipes: [new StandardSchemaValidationPipe()] })
    { tipo, latitude, longitude, raio, cursor, limite }: z.infer<typeof pedidoSchema>,
  ) {
    const ponto = latitude !== undefined && longitude !== undefined ? { latitude, longitude } : undefined;
    return this.consulta.listar(limite, { tipo, ponto, raio, depoisDe: cursor });
  }
}
