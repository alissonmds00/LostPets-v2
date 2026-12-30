import { paginaDosPropriosSchema, parametrosDaListaSchema } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  Query,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { cursorSchema } from './cursor.js';
import { PropriosAnunciosConsulta } from './proprios-anuncios.consulta.js';

/** As regras de parte e de cursor da lista pública. */
const pedidoSchema = parametrosDaListaSchema.pick({ limite: true }).extend({ cursor: cursorSchema.optional() });

@Controller('conta/anuncios')
@UseGuards(ExigirAceite)
export class PropriosAnunciosController {
  constructor(private readonly consulta: PropriosAnunciosConsulta) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: paginaDosPropriosSchema })
  listar(
    @Req() { conta }: PedidoComConta,
    @Query({ schema: pedidoSchema, pipes: [new StandardSchemaValidationPipe()] })
    { limite, cursor }: z.infer<typeof pedidoSchema>,
  ) {
    return this.consulta.listar(conta.id, limite, cursor);
  }
}
