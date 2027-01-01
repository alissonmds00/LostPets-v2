import {
  paginaDaFilaSchema,
  parametrosDaListaSchema,
  quantidadeNaFilaSchema,
  type PaginaDaFila,
  type QuantidadeNaFila,
} from '@lost-pets/contracts';
import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { cursorSchema, FilaDeModeracaoConsulta } from '../anuncios/index.js';
import { ExigirAdministrador } from '../identidade/index.js';

/** As regras de parte das outras listas. */
const pedidoSchema = parametrosDaListaSchema.pick({ limite: true }).extend({ cursor: cursorSchema.optional() });

/** A fila do administrador (CA-101). */
@Controller('moderacao/anuncios')
@UseGuards(ExigirAdministrador)
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class FilaController {
  constructor(private readonly consulta: FilaDeModeracaoConsulta) {}

  @Get()
  @SerializeOptions({ schema: paginaDaFilaSchema })
  listar(
    @Query({ schema: pedidoSchema, pipes: [new StandardSchemaValidationPipe()] })
    { limite, cursor }: z.infer<typeof pedidoSchema>,
  ): Promise<PaginaDaFila> {
    return this.consulta.listar(limite, cursor);
  }

  @Get('quantidade')
  @SerializeOptions({ schema: quantidadeNaFilaSchema })
  async contar(): Promise<QuantidadeNaFila> {
    return { quantidade: await this.consulta.contar() };
  }
}
