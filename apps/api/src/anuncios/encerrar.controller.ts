import {
  encerramentoSchema,
  idDoAnuncioSchema,
  pedidoDeEncerramentoSchema,
  type Encerramento,
  type PedidoDeEncerramento,
} from '@lost-pets/contracts';
import {
  Body,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CamposRecusados } from '../erros/recusa.js';
import { ConferirOrigem, ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { Encerramentos } from './encerrar.js';

@Controller('conta/anuncios/:id/encerramento')
@UseGuards(ExigirAceite, ConferirOrigem)
export class EncerrarController {
  constructor(private readonly encerramentos: Encerramentos) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: encerramentoSchema })
  async encerrar(
    @Req() { conta, id: codigoDaRequisicao }: PedidoComConta,
    @Param('id') id: string,
    @Body({
      schema: pedidoDeEncerramentoSchema,
      pipes: [new StandardSchemaValidationPipe({ exceptionFactory: () => new CamposRecusados(['desfecho']) })],
    })
    { desfecho }: PedidoDeEncerramento,
  ): Promise<Encerramento> {
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    const encerradoEm = await this.encerramentos.encerrar(id, conta.id, desfecho, codigoDaRequisicao);
    return { desfecho, encerradoEm: encerradoEm.toISOString() };
  }
}
