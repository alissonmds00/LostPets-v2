import type { IncomingMessage } from 'node:http';
import { definicaoDaSenhaSchema } from '@lost-pets/contracts';
import { Body, Controller, HttpCode, Put, Req, StandardSchemaValidationPipe, UseGuards } from '@nestjs/common';
import type { z } from 'zod';
import { ConferirOrigem } from './conferir-origem.js';
import { SessoesComAceite } from './exigir-aceite.js';
import { Senhas } from './senha.js';

@Controller('conta/senha')
@UseGuards(ConferirOrigem)
export class SenhaController {
  constructor(
    private readonly comAceite: SessoesComAceite,
    private readonly senhas: Senhas,
  ) {}

  @Put()
  @HttpCode(204)
  async definirOuTrocar(
    @Req() pedido: IncomingMessage & { id: string },
    @Body({ schema: definicaoDaSenhaSchema, pipes: [new StandardSchemaValidationPipe()] })
    { senhaNova, senhaAtual }: z.infer<typeof definicaoDaSenhaSchema>,
  ): Promise<void> {
    const { conta, sessao } = await this.comAceite.exigir(pedido.headers);
    await this.senhas.definirOuTrocar(conta.id, sessao, senhaNova, senhaAtual, pedido.id);
  }
}
