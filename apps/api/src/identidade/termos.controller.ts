import type { IncomingMessage } from 'node:http';
import { aceiteDosTermosSchema, recusaDosTermosSchema, type RecusaDosTermos } from '@lost-pets/contracts';
import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { ConferirOrigem } from './conferir-origem.js';
import { Sessoes } from './sessao.js';
import { Termos } from './termos.js';

@Controller('conta/termos')
@UseGuards(ConferirOrigem)
export class TermosController {
  constructor(
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
  ) {}

  @Post('aceite')
  @HttpCode(204)
  async aceitar(
    @Req() pedido: IncomingMessage & { id: string },
    @Body({ schema: aceiteDosTermosSchema, pipes: [new StandardSchemaValidationPipe()] })
    { versao }: z.infer<typeof aceiteDosTermosSchema>,
  ): Promise<void> {
    const { conta } = await this.sessoes.exigir(pedido.headers);
    await this.termos.aceitar(conta.id, versao, pedido.id);
  }

  @Post('recusa')
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: recusaDosTermosSchema })
  async recusar(@Req() pedido: IncomingMessage & { id: string }): Promise<RecusaDosTermos> {
    const { conta, sessao } = await this.sessoes.exigir(pedido.headers);
    return this.termos.recusar(conta.id, sessao.id, pedido.id);
  }
}
