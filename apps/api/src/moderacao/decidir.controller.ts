import { idDoAnuncioSchema } from '@lost-pets/contracts';
import { Body, Controller, HttpCode, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ConferirOrigem, ExigirAdministrador, type PedidoComConta } from '../identidade/index.js';
import { Decisoes } from './decidir.js';

/** As decisões do administrador sobre um anúncio da fila. */
@Controller('moderacao/anuncios/:id')
@UseGuards(ExigirAdministrador, ConferirOrigem)
export class DecidirController {
  constructor(private readonly decisoes: Decisoes) {}

  @Post('liberacao')
  @HttpCode(204)
  async liberar(
    @Req() { conta, id: codigoDaRequisicao }: PedidoComConta,
    @Param('id') id: string,
    @Body() corpo: unknown,
  ): Promise<void> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    await this.decisoes.liberar(id, conta.id, corpo, codigoDaRequisicao);
  }

  @Post('suspensao')
  @HttpCode(204)
  async suspender(
    @Req() { conta, id: codigoDaRequisicao }: PedidoComConta,
    @Param('id') id: string,
    @Body() corpo: unknown,
  ): Promise<void> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    await this.decisoes.suspender(id, conta.id, corpo, codigoDaRequisicao);
  }
}
