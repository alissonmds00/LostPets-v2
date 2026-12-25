import type { IncomingMessage, ServerResponse } from 'node:http';
import { CABECALHO_DO_CODIGO, entradaComSenhaSchema } from '@lost-pets/contracts';
import { Body, Controller, HttpCode, Post, Req, Res, StandardSchemaValidationPipe, UseGuards } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import type { z } from 'zod';
import { ConferirOrigem } from './conferir-origem.js';
import { Senhas } from './senha.js';

@Controller('entrar/senha')
@UseGuards(ConferirOrigem)
export class EntrarComSenhaController {
  constructor(private readonly senhas: Senhas) {}

  @Post()
  @HttpCode(204)
  async entrar(
    @Req() pedido: IncomingMessage & { id: string },
    @Res({ passthrough: true }) resposta: ServerResponse,
    @Body({ schema: entradaComSenhaSchema, pipes: [new StandardSchemaValidationPipe()] })
    { email, senha }: z.infer<typeof entradaComSenhaSchema>,
  ): Promise<void> {
    const cabecalhos = fromNodeHeaders(pedido.headers);
    // O dado por `registrarRequisicoes`, que vai para a auditoria do login: o de quem pede pode faltar ou não servir.
    cabecalhos.set(CABECALHO_DO_CODIGO, pedido.id);
    const cookies = await this.senhas.entrar(email, senha, cabecalhos, pedido.id);
    for (const cookie of cookies) resposta.appendHeader('Set-Cookie', cookie);
  }
}
