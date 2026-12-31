import {
  contatoLiberadoSchema,
  idDoAnuncioSchema,
  pedidoFeitoSchema,
  type ContatoLiberado,
  type PedidoFeito,
} from '@lost-pets/contracts';
import {
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConferirOrigem, ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { PedidosDeContato } from './pedir.js';

@Controller('anuncios/:id/contato')
@UseGuards(ExigirAceite, ConferirOrigem)
export class PedirController {
  constructor(private readonly pedidos: PedidosDeContato) {}

  /** Pedir e rever são a mesma operação: repetir é seguro. */
  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: contatoLiberadoSchema })
  pedir(@Req() { conta, id: codigo }: PedidoComConta, @Param('id') id: string): Promise<ContatoLiberado> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    return this.pedidos.pedir(id, conta.id, codigo);
  }

  @Get('pedido')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: pedidoFeitoSchema })
  async jaPediu(@Req() { conta }: PedidoComConta, @Param('id') id: string): Promise<PedidoFeito> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    return { jaPediu: await this.pedidos.jaPediu(id, conta.id) };
  }
}
