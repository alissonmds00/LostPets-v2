import {
  idDoAnuncioSchema,
  paginaDePedidosSchema,
  parametrosDaListaSchema,
  type PaginaDePedidos,
} from '@lost-pets/contracts';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { cursorSchema } from './cursor.js';
import { ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { QuemPediuConsulta } from './quem-pediu.consulta.js';

/** As regras de parte das outras listas. */
const pedidoSchema = parametrosDaListaSchema.pick({ limite: true }).extend({ cursor: cursorSchema.optional() });

@Controller('conta/anuncios/:id/pedidos')
@UseGuards(ExigirAceite)
export class QuemPediuController {
  constructor(private readonly consulta: QuemPediuConsulta) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: paginaDePedidosSchema })
  listar(
    @Req() { conta }: PedidoComConta,
    @Param('id') id: string,
    @Query({ schema: pedidoSchema, pipes: [new StandardSchemaValidationPipe()] })
    { limite, cursor }: z.infer<typeof pedidoSchema>,
  ): Promise<PaginaDePedidos> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    return this.consulta.listar(id, conta.id, limite, cursor);
  }
}
