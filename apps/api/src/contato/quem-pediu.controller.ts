import { idDoAnuncioSchema, paginaDePedidosSchema, type PaginaDePedidos } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { QuemPediuConsulta } from './quem-pediu.consulta.js';

const POR_PARTE = 20;

@Controller('conta/anuncios/:id/pedidos')
@UseGuards(ExigirAceite)
export class QuemPediuController {
  constructor(private readonly consulta: QuemPediuConsulta) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: paginaDePedidosSchema })
  listar(@Req() { conta }: PedidoComConta, @Param('id') id: string): Promise<PaginaDePedidos> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    return this.consulta.listar(id, conta.id, POR_PARTE);
  }
}
